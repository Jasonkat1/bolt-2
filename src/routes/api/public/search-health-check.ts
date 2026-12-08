import { createFileRoute } from "@tanstack/react-router";

// Weekly Google Search check. Only emails info@aminofuellabs.com when something
// failed, dropped, or went stale. Read-only: never changes the site or Google.
// Called by a scheduled job with the shared report secret.

const STORE_INBOX = "info@aminofuellabs.com";
const SITE = "https://www.aminofuellabs.com/";
const SITEMAP = "https://www.aminofuellabs.com/sitemap.xml";
const GATEWAY = "https://connector-gateway.lovable.dev/google_search_console";

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

async function sendAlert(problems: string[], summary: string[]) {
  const key = process.env["RESEND_API_KEY"];
  if (!key) return false;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "Amino Fuel Labs Reports <orders@aminofuellabs.com>",
      to: [STORE_INBOX],
      subject: `ALERT: Google Search check found ${problems.length} issue${problems.length === 1 ? "" : "s"}`,
      html: `<div style="font-family:Arial,sans-serif"><h2>Google Search check needs attention</h2><ul>${problems
        .map((p) => `<li>${esc(p)}</li>`)
        .join("")}</ul><h3>This week's numbers</h3><ul>${summary
        .map((p) => `<li>${esc(p)}</li>`)
        .join("")}</ul><p>Nothing was changed on the site. Ask in Lovable chat for a closer look.</p></div>`,
    }),
  }).catch(() => null);
  return !!res?.ok;
}

const ymd = (d: Date) => d.toISOString().slice(0, 10);
const daysAgo = (n: number) => new Date(Date.now() - n * 86400000);

export const Route = createFileRoute("/api/public/search-health-check")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const provided =
          request.headers.get("x-cron-secret")?.trim() ??
          (request.headers.get("authorization") ?? "").replace(/^[Bb]earer /, "").trim();
        const { data: cfg } = await supabaseAdmin
          .from("internal_config")
          .select("value")
          .eq("key", "email_report_cron_secret")
          .maybeSingle();
        if (!provided || !cfg?.value || provided !== String(cfg.value)) {
          return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const problems: string[] = [];
        const summary: string[] = [];
        const lovableKey = process.env["LOVABLE_API_KEY"];
        const gscKey = process.env["GOOGLE_SEARCH_CONSOLE_API_KEY"];

        // 1. Live sitemap reachable
        try {
          const sm = await fetch(SITEMAP);
          const xml = sm.ok ? await sm.text() : "";
          const count = (xml.match(/<loc>/g) ?? []).length;
          if (!sm.ok) problems.push(`Sitemap did not load (status ${sm.status}).`);
          else if (count < 250) problems.push(`Sitemap lists only ${count} pages (expected about 306).`);
          else summary.push(`Sitemap: ${count} pages.`);
        } catch {
          problems.push("Sitemap could not be reached.");
        }

        if (!lovableKey || !gscKey) {
          problems.push("Google Search Console connection is missing — search data could not be checked.");
        } else {
          const headers = { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": gscKey };
          const gsc = async (path: string, init?: RequestInit) => {
            const r = await fetch(`${GATEWAY}${path}`, {
              ...init,
              headers: { ...headers, "Content-Type": "application/json", ...(init?.headers ?? {}) },
            });
            if (!r.ok) throw new Error(`${r.status}: ${(await r.text()).slice(0, 200)}`);
            return r.status === 204 ? {} : r.json();
          };

          let siteUrl: string | null = null;
          try {
            const { siteEntry = [] } = (await gsc("/webmasters/v3/sites")) as {
              siteEntry?: { siteUrl: string; permissionLevel?: string }[];
            };
            siteUrl =
              siteEntry.find((e) => e.siteUrl === SITE && e.permissionLevel !== "siteUnverifiedUser")?.siteUrl ?? null;
            if (!siteUrl) problems.push("The www.aminofuellabs.com property is no longer verified in Search Console.");
          } catch (e) {
            problems.push(`Could not reach Google Search Console (${(e as Error).message}). The connection may need reconnecting.`);
          }

          if (siteUrl) {
            const enc = encodeURIComponent(siteUrl);
            // 2. Sitemap status in Google
            try {
              const s = (await gsc(`/webmasters/v3/sites/${enc}/sitemaps/${encodeURIComponent(SITEMAP)}`)) as {
                lastDownloaded?: string;
                errors?: string;
                warnings?: string;
              };
              const last = s.lastDownloaded ? new Date(s.lastDownloaded) : null;
              if (!last) problems.push("Google has not read the sitemap yet.");
              else {
                const age = Math.floor((Date.now() - last.getTime()) / 86400000);
                summary.push(`Google last read the sitemap ${age} day(s) ago.`);
                if (age > 14) problems.push(`Google hasn't read the sitemap in ${age} days (stale).`);
              }
              if (Number(s.errors ?? 0) > 0) problems.push(`Search Console reports ${s.errors} sitemap error(s).`);
            } catch (e) {
              problems.push(`Sitemap status check failed (${(e as Error).message}).`);
            }

            // 3. Homepage still indexed with the right canonical
            try {
              const r = (await gsc("/v1/urlInspection/index:inspect", {
                method: "POST",
                body: JSON.stringify({ inspectionUrl: SITE, siteUrl }),
              })) as { inspectionResult?: { indexStatusResult?: { verdict?: string; googleCanonical?: string; coverageState?: string } } };
              const ix = r.inspectionResult?.indexStatusResult;
              if (ix?.verdict !== "PASS") problems.push(`Homepage is not showing as indexed (${ix?.coverageState ?? "unknown"}).`);
              else summary.push("Homepage: indexed.");
              if (ix?.googleCanonical && ix.googleCanonical.replace(/\/$/, "") !== SITE.replace(/\/$/, ""))
                problems.push(`Google picked a different main address for the homepage: ${ix.googleCanonical}`);
            } catch (e) {
              problems.push(`Homepage index check failed (${(e as Error).message}).`);
            }

            // 4. Traffic: last 7 complete days vs the 7 before (Google data lags ~3 days)
            try {
              const q = async (start: Date, end: Date) => {
                const r = (await gsc(`/webmasters/v3/sites/${enc}/searchAnalytics/query`, {
                  method: "POST",
                  body: JSON.stringify({ startDate: ymd(start), endDate: ymd(end) }),
                })) as { rows?: { clicks: number; impressions: number; position: number }[] };
                return r.rows?.[0] ?? { clicks: 0, impressions: 0, position: 0 };
              };
              const cur = await q(daysAgo(9), daysAgo(3));
              const prev = await q(daysAgo(16), daysAgo(10));
              summary.push(
                `Clicks ${cur.clicks} (prior week ${prev.clicks}), impressions ${cur.impressions} (prior ${prev.impressions}), avg position ${cur.position.toFixed(1)} (prior ${prev.position.toFixed(1)}).`,
              );
              if (cur.impressions === 0) problems.push("No search data for the last week — Google data may be stale or the site dropped out.");
              if (prev.clicks >= 30 && cur.clicks < prev.clicks * 0.7)
                problems.push(`Search clicks dropped ${Math.round((1 - cur.clicks / prev.clicks) * 100)}% week over week.`);
              if (prev.impressions >= 1000 && cur.impressions < prev.impressions * 0.7)
                problems.push(`Search impressions dropped ${Math.round((1 - cur.impressions / prev.impressions) * 100)}% week over week.`);
              if (prev.position > 0 && cur.position - prev.position > 5)
                problems.push(`Average ranking slipped from ${prev.position.toFixed(1)} to ${cur.position.toFixed(1)}.`);
            } catch (e) {
              problems.push(`Search traffic check failed (${(e as Error).message}).`);
            }
          }
        }

        const emailed = problems.length ? await sendAlert(problems, summary) : false;
        return Response.json({ ok: problems.length === 0, problems, summary, emailed });
      },
    },
  },
});
