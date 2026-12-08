import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { sendMail, BUSINESS_ADDRESS } from "../_shared/mailer.ts";

// Abandoned-checkout recovery.
// Finds checkout sessions that never produced an order and sends the shopper a
// single reminder with a link back to the cart. Runs hourly via pg_cron and is
// idempotent per checkout row (mailer idempotency key), so a checkout can only
// ever receive one recovery email.

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-cron-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SITE = "https://www.aminofuellabs.com";

// Wait this long after checkout before nudging, and never nudge older ones.
const MIN_AGE_HOURS = 2;
const MAX_AGE_HOURS = 72;

// Internal/test addresses that must never receive a recovery email.
const INTERNAL_EMAILS = new Set([
  "info@aminofuellabs.com",
  "aminofuelpayment@gmail.com",
  "orders@aminofuellabs.com",
  "jkatz20@gmail.com",
]);

// Real store checkouts look like AF-YYYYMMDD-XXXXXX; test/preview rows don't.
const REAL_ORDER_NUMBER = /^AF-\d{8}-[A-Z0-9]{6}$/;


const money = (n: number) => `$${Number(n || 0).toFixed(2)}`;

function buildHtml(opts: { itemCount: number; total: number; promo: string }) {
  const { itemCount, total, promo } = opts;
  const items = itemCount === 1 ? "1 item" : `${itemCount} items`;
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Your Cart Is Saved - Amino Fuel Labs</title>
    <style>
      @media only screen and (max-width: 600px) {
        .email-container { width: 100% !important; }
        .email-content { padding: 20px 15px !important; }
        .header-section { padding: 25px 15px !important; }
        .header-title { font-size: 22px !important; }
        .promo-code { font-size: 20px !important; padding: 12px 20px !important; }
      }
    </style>
  </head>
  <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #000000; margin: 0; padding: 0; background-color: #ffffff;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #ffffff;">
      <tr>
        <td align="center" style="padding: 20px 10px;">
          <table role="presentation" class="email-container" width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto;">
            <!-- Header -->
            <tr>
              <td class="header-section" style="background: #ffffff; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; border-bottom: 1px solid #e5e7eb;">
                <img src="https://www.aminofuellabs.com/logo.png" alt="Amino Fuel Labs" width="160" height="auto" style="display: block; margin: 0 auto 20px auto; max-width: 160px;" />
                <h1 class="header-title" style="color: #000000; margin: 0; font-size: 24px;">You Left Something in Your Cart</h1>
                <div style="background: #f3f4f6; padding: 10px 20px; border-radius: 8px; display: inline-block; margin-top: 15px;">
                  <span style="color: #000000; font-size: 14px;">${items} &bull; Est. total ${money(total)}</span>
                </div>
              </td>
            </tr>

            <!-- Content -->
            <tr>
              <td class="email-content" style="background: #ffffff; padding: 30px; border-radius: 0 0 10px 10px;">
                <div style="background: #ffffff; padding: 20px; border-radius: 8px; border: 1px solid #e5e7eb; margin-bottom: 20px; color: #000000; font-size: 15px; line-height: 1.8; text-align: left;">
                  <p style="margin: 0 0 18px 0;">Your order wasn't completed — but don't worry, <strong>we saved your cart</strong> for you.</p>
                  <p style="margin: 0;">Pick up right where you left off and complete your purchase in just a couple of clicks.</p>
                </div>

                <p style="margin: 0 0 25px 0; text-align: center;">
                  <a href="${SITE}/cart"
                     style="display: inline-block; background: #000000; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: bold; font-size: 16px;">
                    Complete Your Order
                  </a>
                </p>

                <!-- Promo Code -->
                <div style="margin-top: 10px; padding: 25px; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; text-align: center;">
                  <p style="color: #000000; font-size: 13px; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: 1px;">&#127873; A Little Extra Motivation</p>
                  <p style="color: #000000; font-size: 17px; font-weight: bold; margin: 0 0 15px 0;">Get 10% OFF Your Order!</p>
                  <div class="promo-code" style="background: #000000; padding: 15px 25px; border-radius: 8px; display: inline-block;">
                    <span style="font-size: 22px; font-weight: bold; color: #ffffff; letter-spacing: 3px;">${promo}</span>
                  </div>
                  <p style="color: #000000; font-size: 12px; margin: 15px 0 0 0;">Use this code at checkout to take 10% off</p>
                </div>

                <div style="margin-top: 25px; padding: 20px; background: #ffffff; border-radius: 8px; border: 1px solid #e5e7eb; text-align: center;">
                  <p style="margin: 0 0 8px 0; font-size: 15px; font-weight: bold; color: #000000;">Need Help?</p>
                  <p style="margin: 0; color: #000000; font-size: 13px;">
                    Questions about availability, COAs, or payment?<br>
                    Contact us at <a href="mailto:info@aminofuellabs.com" style="color: #000000; font-weight: bold;">info@aminofuellabs.com</a>
                  </p>
                </div>

                <div style="margin-top: 25px; text-align: center; color: #000000;">
                  <p style="font-size: 11px; color: #6b7280; margin: 0 0 8px 0;">
                    All products are sold strictly for laboratory research use only.                   </p>
                  <p style="font-size: 11px; color: #6b7280; margin: 0 0 8px 0;">
                    ${BUSINESS_ADDRESS}<br/>
                    You received this because you started a checkout at aminofuellabs.com.
                    Reply "unsubscribe" to stop cart reminders.
                  </p>
                  <p style="font-size: 11px; color: #000000; margin: 0;">
                    &copy; ${new Date().getFullYear()} Amino Fuel Labs. All rights reserved.
                  </p>
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const admin = createClient(SUPABASE_URL, SERVICE);
  const url = new URL(req.url);
  const dryRun = url.searchParams.get("dry_run") === "true";

  // Auth: shared cron secret from internal_config.
  const headerSecret = req.headers.get("x-cron-secret")?.trim() ?? "";
  const { data: cfg } = await admin
    .from("internal_config")
    .select("value")
    .eq("key", "reminder_cron_secret")
    .maybeSingle();
  if (!cfg?.value || cfg.value !== headerSecret) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Test mode: send one sample email to the given address (still requires cron secret).
  const testEmail = url.searchParams.get("test_email");
  if (testEmail) {
    const result = await sendMail({
      to: [testEmail],
      subject: "Your Amino Fuel Labs cart is still saved",
      html: buildHtml({ itemCount: 2, total: 184.5, promo: "FUEL10" }),
      template: "abandoned_checkout_recovery",
      idempotencyKey: `abandoned-checkout-test-${Date.now()}`,
      kind: "marketing",
    });
    return new Response(
      JSON.stringify({ test: true, to: testEmail, ok: result.ok, error: result.error ?? null }),
      { status: result.ok ? 200 : 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  const reportTo = url.searchParams.get("report_to");

  const now = Date.now();
  const notAfter = new Date(now - MIN_AGE_HOURS * 3600_000).toISOString();
  const notBefore = new Date(now - MAX_AGE_HOURS * 3600_000).toISOString();

  const { data: checkouts, error } = await admin
    .from("checkout_customers")
    .select("id, email, first_name, item_count, order_total, order_number, created_at")
    .gte("created_at", notBefore)
    .lte("created_at", notAfter)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("[abandoned-checkout] fetch error", error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const candidates = (checkouts ?? []).filter((c) => {
    const email = (c.email ?? "").trim().toLowerCase();
    if (!email || !email.includes("@")) return false;
    if (INTERNAL_EMAILS.has(email)) return false;
    // Only real store checkouts (test rows use non AF- order numbers).
    if (!c.order_number || !REAL_ORDER_NUMBER.test(String(c.order_number))) return false;
    if (!c.order_total || Number(c.order_total) <= 0) return false;
    return true;
  });

  const orderNumbers = candidates.map((c) => c.order_number as string);
  const placed = new Set<string>();
  if (orderNumbers.length) {
    const { data: orders } = await admin
      .from("orders")
      .select("order_number")
      .in("order_number", orderNumbers)
      .is("deleted_at", null);
    for (const o of orders ?? []) placed.add(o.order_number as string);
  }

  const sent: string[] = [];
  const skipped: string[] = [];
  const failed: string[] = [];

  // Report mode: email the abandoned-checkout list to the given internal
  // address (still gated by the cron secret). Does not email customers.
  if (reportTo) {
    const unrecovered = candidates.filter((c) => !placed.has(c.order_number as string));
    const esc = (v: unknown) =>
      String(v ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]!));
    const rows = unrecovered
      .map(
        (c) => `<tr>
          <td style="padding:6px 10px;border-bottom:1px solid #e5e7eb;">${esc(c.order_number)}</td>
          <td style="padding:6px 10px;border-bottom:1px solid #e5e7eb;">${esc(c.first_name)}</td>
          <td style="padding:6px 10px;border-bottom:1px solid #e5e7eb;">${esc(c.email)}</td>
          <td style="padding:6px 10px;border-bottom:1px solid #e5e7eb;">${esc(c.item_count ?? 1)}</td>
          <td style="padding:6px 10px;border-bottom:1px solid #e5e7eb;">${money(Number(c.order_total ?? 0))}</td>
          <td style="padding:6px 10px;border-bottom:1px solid #e5e7eb;">${new Date(c.created_at as string).toLocaleString("en-US", { timeZone: "America/New_York" })} ET</td>
        </tr>`,
      )
      .join("");
    const html = `<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;color:#111;">
      <h2>Abandoned Checkouts (last ${MAX_AGE_HOURS}h, no order placed)</h2>
      <p>${unrecovered.length} abandoned checkout(s) in the recovery window. Recovery emails are sent automatically by the hourly job; this is a copy of the current list.</p>
      <table cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:13px;">
        <tr style="background:#f3f4f6;text-align:left;">
          <th style="padding:6px 10px;">Order #</th><th style="padding:6px 10px;">Name</th><th style="padding:6px 10px;">Email</th><th style="padding:6px 10px;">Items</th><th style="padding:6px 10px;">Total</th><th style="padding:6px 10px;">Checkout started</th>
        </tr>
        ${rows || `<tr><td colspan="6" style="padding:10px;">None in window.</td></tr>`}
      </table>
      <p style="font-size:12px;color:#6b7280;">${BUSINESS_ADDRESS}</p>
    </body></html>`;
    const result = await sendMail({
      to: [reportTo],
      subject: `Abandoned checkout list — ${unrecovered.length} pending (last ${MAX_AGE_HOURS}h)`,
      html,
      template: "abandoned_checkout_list_report",
      idempotencyKey: `abandoned-checkout-report-${Date.now()}`,
      kind: "transactional",
    });
    return new Response(
      JSON.stringify({ report: true, to: reportTo, count: unrecovered.length, ok: result.ok, error: result.error ?? null }),
      { status: result.ok ? 200 : 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  for (const c of candidates) {
    if (placed.has(c.order_number as string)) {
      skipped.push(`${c.order_number}:ordered`);
      continue;
    }
    if (dryRun) {
      skipped.push(`${c.order_number}:dry_run`);
      continue;
    }

    const result = await sendMail({
      to: [String(c.email)],
      subject: "Your Amino Fuel Labs cart is still saved",
      html: buildHtml({
        itemCount: Number(c.item_count ?? 1),
        total: Number(c.order_total ?? 0),
        promo: "FUEL10",
      }),
      template: "abandoned_checkout_recovery",
      idempotencyKey: `abandoned-checkout-${c.id}`,
      kind: "marketing",
    });

    if (result.ok) sent.push(String(c.order_number));
    else {
      console.error(`[abandoned-checkout] send failed ${c.order_number}`, result.error);
      failed.push(`${c.order_number}:${result.status}`);
    }
  }

  return new Response(
    JSON.stringify({
      processedAt: new Date(now).toISOString(),
      window: { from: notBefore, to: notAfter },
      candidates: candidates.length,
      sent,
      skipped,
      failed,
    }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
});
