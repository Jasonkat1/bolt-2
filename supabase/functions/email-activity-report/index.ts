import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { sendMail } from "../_shared/mailer.ts";

// Daily digest of NON-CHECKOUT emails sent by the site.
// "Checkout" mail = order confirmations/admin copies + abandoned-checkout
// recovery. Everything else (contact, reminders, marketing, misc) is counted
// and broken down here.

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-cron-secret",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const CHECKOUT_TEMPLATE_MATCHERS = [/^order[-_]/i, /checkout/i, /shipping[-_]label/i];

function isCheckoutTemplate(template: string) {
  return CHECKOUT_TEMPLATE_MATCHERS.some((re) => re.test(template));
}

function etDayRange(now = new Date()) {
  // Previous full Eastern-time day.
  const et = new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" }));
  const offsetMs = now.getTime() - et.getTime();
  const startEt = new Date(et);
  startEt.setHours(0, 0, 0, 0);
  startEt.setDate(startEt.getDate() - 1);
  const endEt = new Date(startEt);
  endEt.setDate(endEt.getDate() + 1);
  return {
    start: new Date(startEt.getTime() + offsetMs),
    end: new Date(endEt.getTime() + offsetMs),
    label: `${startEt.getFullYear()}-${String(startEt.getMonth() + 1).padStart(2, "0")}-${String(startEt.getDate()).padStart(2, "0")}`,
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const admin = createClient(SUPABASE_URL, SERVICE);

  const provided =
    req.headers.get("x-cron-secret")?.trim() ??
    (req.headers.get("authorization") ?? "").replace(/^[Bb]earer /, "").trim();

  const accepted: string[] = [];
  const { data: cfg } = await admin
    .from("internal_config")
    .select("value")
    .eq("key", "email_report_cron_secret")
    .maybeSingle();
  if (cfg?.value) accepted.push(String(cfg.value));
  const envSecret = Deno.env.get("SALES_REPORT_CRON_SECRET");
  if (envSecret) accepted.push(envSecret);

  if (!provided || !accepted.includes(provided)) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const { start, end, label } = etDayRange();

  const { data: rows, error } = await admin
    .from("email_send_log")
    .select("template, recipient, status, kind, created_at")
    .gte("created_at", start.toISOString())
    .lt("created_at", end.toISOString());

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const all = rows ?? [];
  const nonCheckout = all.filter((r) => !isCheckoutTemplate(String(r.template)));
  const checkout = all.length - nonCheckout.length;

  const byTemplate = new Map<string, { sent: number; failed: number }>();
  for (const r of nonCheckout) {
    const key = String(r.template);
    const cur = byTemplate.get(key) ?? { sent: 0, failed: 0 };
    if (String(r.status).toLowerCase() === "sent" || String(r.status).toLowerCase() === "ok") cur.sent += 1;
    else cur.failed += 1;
    byTemplate.set(key, cur);
  }
  const breakdown = Array.from(byTemplate.entries())
    .map(([template, v]) => ({ template, ...v, total: v.sent + v.failed }))
    .sort((a, b) => b.total - a.total);

  const marketing = nonCheckout.filter((r) => r.kind === "marketing").length;
  const transactional = nonCheckout.length - marketing;
  const uniqueRecipients = new Set(nonCheckout.map((r) => r.recipient)).size;

  const rowsHtml = breakdown.length
    ? breakdown
        .map(
          (b) =>
            `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee;font-family:monospace">${b.template}</td><td style="padding:6px 10px;border-bottom:1px solid #eee;text-align:right">${b.total}</td><td style="padding:6px 10px;border-bottom:1px solid #eee;text-align:right;color:${b.failed ? "#b91c1c" : "#555"}">${b.failed}</td></tr>`,
        )
        .join("")
    : `<tr><td colspan="3" style="padding:10px;color:#555">No non-checkout emails sent.</td></tr>`;

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;padding:24px;color:#111">
      <h2 style="margin:0 0 4px;color:#0f172a">Non-Checkout Email Report</h2>
      <p style="margin:0 0 18px;color:#555">${label} (Eastern Time)</p>
      <p style="font-size:28px;margin:0 0 4px;font-weight:bold">${nonCheckout.length}</p>
      <p style="margin:0 0 18px;color:#555">non-checkout emails sent to ${uniqueRecipients} recipient(s)
        &nbsp;·&nbsp; ${transactional} transactional, ${marketing} marketing</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        <tr><th align="left" style="padding:6px 10px;border-bottom:2px solid #ddd">Template</th>
            <th align="right" style="padding:6px 10px;border-bottom:2px solid #ddd">Total</th>
            <th align="right" style="padding:6px 10px;border-bottom:2px solid #ddd">Failed</th></tr>
        ${rowsHtml}
      </table>
      <p style="margin-top:20px;color:#64748b;font-size:13px">
        Excluded as checkout mail: ${checkout} (order confirmations, admin copies, abandoned-checkout recovery).
      </p>
    </div>`;

  const recipients = (Deno.env.get("SALES_REPORT_RECIPIENTS") || "info@aminofuellabs.com")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const url = new URL(req.url);
  const dryRun = url.searchParams.get("dryRun") === "1";

  let mail: unknown = { skipped: true };
  if (!dryRun) {
    mail = await sendMail({
      to: recipients,
      subject: `Non-checkout email report — ${label}: ${nonCheckout.length} sent`,
      html,
      template: "email_activity_report",
      idempotencyKey: `email-activity-report-${label}`,
      kind: "transactional",
    });
  }

  return new Response(
    JSON.stringify({
      date: label,
      nonCheckoutTotal: nonCheckout.length,
      checkoutExcluded: checkout,
      transactional,
      marketing,
      uniqueRecipients,
      breakdown,
      mail,
    }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
});
