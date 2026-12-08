import { createFileRoute } from "@tanstack/react-router";

// Weekly email to the owner listing every email left on the site in the
// past 7 days (20% off pop-up, checkout, wholesale), with a spreadsheet (CSV).
// Called by a scheduled job with the shared report secret.

const SOURCE_LABELS: Record<string, string> = {
  "welcome-popup": "20% off pop-up",
  manual_checkout: "Checkout",
  checkout: "Checkout",
  wholesale: "Wholesale",
  "contact-form": "Contact form",
};

const label = (s: string) => SOURCE_LABELS[s] ?? s;
const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const csvCell = (s: string) => {
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};
const etTime = (iso: string) =>
  new Date(iso).toLocaleString("en-US", {
    timeZone: "America/New_York",
    dateStyle: "medium",
    timeStyle: "short",
  });
const etDate = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "America/New_York" });

function toBase64(s: string) {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

export const Route = createFileRoute("/api/public/weekly-email-list")({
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

        const end = new Date();
        const start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);

        const { data, error } = await supabaseAdmin
          .from("checkout_emails")
          .select("email, source, marketing_opt_in, created_at")
          .gte("created_at", start.toISOString())
          .lt("created_at", end.toISOString())
          .order("created_at", { ascending: false })
          .limit(5000);
        if (error) return Response.json({ error: error.message }, { status: 500 });

        // One row per email + place (checkout may log the same person repeatedly).
        const seen = new Set<string>();
        const rows = (data ?? []).filter((r) => {
          const k = `${String(r.email).toLowerCase()}|${r.source}`;
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        });

        const counts = new Map<string, number>();
        for (const r of rows) counts.set(label(r.source), (counts.get(label(r.source)) ?? 0) + 1);

        const range = `${etDate(start)} to ${etDate(end)}`;
        const csv = [
          ["Email", "Where", "Wants promotions", "Date (Eastern)"].map(csvCell).join(","),
          ...rows.map((r) =>
            [r.email, label(r.source), r.marketing_opt_in ? "Yes" : "No", etTime(r.created_at)]
              .map((v) => csvCell(String(v)))
              .join(","),
          ),
        ].join("\r\n");

        const summary =
          Array.from(counts.entries())
            .map(([k, v]) => `${esc(k)}: <b>${v}</b>`)
            .join(" &nbsp;·&nbsp; ") || "None";
        const cell = "padding:6px 10px;border-bottom:1px solid #eee";
        const tableRows = rows.length
          ? rows
              .map(
                (r) =>
                  `<tr><td style="${cell}">${esc(r.email)}</td><td style="${cell}">${esc(label(r.source))}</td><td style="${cell};color:#555">${esc(etTime(r.created_at))}</td></tr>`,
              )
              .join("")
          : `<tr><td colspan="3" style="padding:10px;color:#555">No emails were left this week.</td></tr>`;

        const th = "padding:6px 10px;border-bottom:2px solid #ddd";
        const html = `
          <div style="font-family:Arial,sans-serif;max-width:680px;margin:auto;padding:24px;color:#111">
            <h2 style="margin:0 0 4px;color:#0f172a">Weekly Email Sign-ups</h2>
            <p style="margin:0 0 16px;color:#555">${range} (Eastern Time)</p>
            <p style="font-size:28px;margin:0 0 4px;font-weight:bold">${rows.length}</p>
            <p style="margin:0 0 18px;color:#555">${summary}</p>
            <table style="width:100%;border-collapse:collapse;font-size:14px">
              <tr><th align="left" style="${th}">Email</th><th align="left" style="${th}">Where</th><th align="left" style="${th}">When</th></tr>
              ${tableRows}
            </table>
            <p style="margin-top:18px;color:#64748b;font-size:13px">The full list is attached as a spreadsheet.</p>
          </div>`;

        const recipients = Array.from(
          new Set(
            ["info@aminofuellabs.com", ...(process.env["SALES_REPORT_RECIPIENTS"] || "").split(",")]
              .map((s) => s.trim().toLowerCase())
              .filter(Boolean),
          ),
        );

        if (new URL(request.url).searchParams.get("dryRun") === "1") {
          return Response.json({ range, total: rows.length, bySource: Object.fromEntries(counts), sent: false });
        }

        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env["RESEND_API_KEY"]}`,
            "Content-Type": "application/json",
            "Idempotency-Key": `weekly-email-list-${etDate(end)}`,
          },
          body: JSON.stringify({
            from: "Amino Fuel Labs Reports <orders@aminofuellabs.com>",
            to: recipients,
            reply_to: "info@aminofuellabs.com",
            subject: `Weekly email sign-ups — ${rows.length} new (${range})`,
            html,
            attachments: [{ filename: `email-signups-${etDate(end)}.csv`, content: toBase64(csv) }],
          }),
        });
        await res.text(); // provider body may echo recipient addresses; not logged or returned
        if (!res.ok) {
          console.error(`Weekly email list send failed [${res.status}]`);
          return Response.json({ error: `Send failed [${res.status}]` }, { status: 502 });
        }
        return Response.json({ range, total: rows.length, bySource: Object.fromEntries(counts), sent: true });
      },
    },
  },
});
