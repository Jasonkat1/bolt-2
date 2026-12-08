import { createClient } from "npm:@supabase/supabase-js@2.57.2";

// Order integrity scan — runs 3x/day.
// Recomputes every recent order from its line items (subtotal → promo/bulk
// discount → shipping → 8.625% tax → total), auto-corrects drifted money
// columns, and reports anything it cannot safely fix (orders with no items,
// missing shipping address, long-stuck pending orders).

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const ALERT_TO = "info@aminofuellabs.com";
const ALERT_FROM = "Order Monitor <info@aminofuellabs.com>";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

// Canonical promo table — must match create-payment / create-order.
const PROMO_CODES: Record<string, number> = {
  PEPTIDE10: 10, RESEARCH20: 20, NEWCUSTOMER: 15, FRIEND10: 10, FUEL10: 10, HEALTH10: 10, HEALTH15: 15,
  FIRST20: 20, ASH10: 10, GRANT10: 10, ALISHA10: 10, JK35: 35, JK30: 30, JK20: 20, AK20: 20,
  KK20: 20, MARG10: 10, FIT15: 15, MD15: 15, JMK15: 15, JMK20: 20, "20OFF": 20, "30OFF": 30,
};
// Stackable bulk deals (create-order lines ~154-180). GLP60 = 60% off the
// Retatrutide/Tirzepatide portion; BULK50 = 50% off everything else. Orders
// store them stacked as "GLP60+BULK50".
const GLP60_CODE = "GLP60";
const BULK50_CODE = "BULK50";
const STACKABLE_CODES = new Set([GLP60_CODE, BULK50_CODE]);
// Minimum-order promo codes (JMK20 requires a $600 subtotal).
const MIN_ORDER_CODES: Record<string, number> = { JMK20: 600 };
const GLP_NAME_RE = /retatrutide|tirzepatide/i;
const TAX_RATE = 0.08625;
const FREE_SHIPPING_CENTS = 30000;
const BULK_THRESHOLD_ITEMS = 5;
const LOOKBACK_DAYS = 14;
const MAX_ORDERS = 200;
const STUCK_PENDING_HOURS = 72;
const LOCK_KEY = "order_health_scan_lock";
const LOCK_TTL_MS = 10 * 60 * 1000;

const cents = (v: unknown) => Math.round(Number(v ?? 0) * 100);
const money = (c: number) => `$${(c / 100).toFixed(2)}`;
const et = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { timeZone: "America/New_York" });

type Issue = {
  orderNumber: string;
  kind: string;
  detail: string;
  action: "auto-fixed" | "needs review";
};

async function sendReport(issues: Issue[], scanned: number, fixed: number) {
  if (!RESEND_API_KEY) {
    console.error("Missing RESEND_API_KEY — cannot send order scan report");
    return;
  }
  const rows = issues.map((i) =>
    `<tr>
      <td style="padding:6px 10px;border-bottom:1px solid #eee">${i.action === "auto-fixed" ? "🛠️" : "⚠️"}</td>
      <td style="padding:6px 10px;border-bottom:1px solid #eee;font-family:monospace">${i.orderNumber}</td>
      <td style="padding:6px 10px;border-bottom:1px solid #eee">${i.kind}</td>
      <td style="padding:6px 10px;border-bottom:1px solid #eee;color:#555">${i.detail}</td>
      <td style="padding:6px 10px;border-bottom:1px solid #eee">${i.action}</td>
    </tr>`
  ).join("");
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:760px;margin:auto;padding:20px;color:#111">
      <h2 style="margin:0 0 6px;color:#b45309">Amino Fuel Labs — Order Scan</h2>
      <p style="margin:0 0 14px;color:#555">
        ${scanned} order(s) scanned (last ${LOOKBACK_DAYS} days) · ${fixed} auto-fixed ·
        ${issues.length - fixed} need review · ${et(new Date().toISOString())} ET
      </p>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        <tr style="text-align:left;background:#f7f7f7">
          <th style="padding:6px 10px"></th><th style="padding:6px 10px">Order</th>
          <th style="padding:6px 10px">Issue</th><th style="padding:6px 10px">Detail</th>
          <th style="padding:6px 10px">Action</th>
        </tr>
        ${rows}
      </table>
    </div>`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${RESEND_API_KEY}` },
    body: JSON.stringify({
      from: ALERT_FROM,
      to: [ALERT_TO],
      subject: `Order scan: ${fixed} fixed, ${issues.length - fixed} need review`,
      html,
    }),
  });
  if (!res.ok) console.error("Resend order report failed:", res.status); // provider body may echo recipient addresses
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const admin = createClient(SUPABASE_URL, SERVICE);

  // Auth: rotatable cron secret in internal_config, or the shared health secret.
  const expectedSecret = Deno.env.get("HEALTH_CHECK_SECRET");
  let cronSecret: string | null = null;
  try {
    const { data } = await admin
      .from("internal_config").select("value").eq("key", "order_scan_secret").maybeSingle();
    cronSecret = (data?.value as string) ?? null;
  } catch (_e) { /* ignore */ }
  const auth = req.headers.get("authorization") ?? "";
  const bearer = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  const headerSecret = req.headers.get("x-cron-secret")?.trim() ?? "";
  const authorized =
    (!!expectedSecret && bearer === expectedSecret) ||
    (!!cronSecret && (headerSecret === cronSecret || bearer === cronSecret));
  if (!authorized) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Single-flight lease so overlapping runs never double-write.
  const now = Date.now();
  const { data: lockRow } = await admin
    .from("internal_config").select("value").eq("key", LOCK_KEY).maybeSingle();
  const heldUntil = Number(lockRow?.value ?? 0);
  if (heldUntil > now) {
    return new Response(JSON.stringify({ skipped: "another scan is running" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  await admin.from("internal_config")
    .upsert({ key: LOCK_KEY, value: String(now + LOCK_TTL_MS), updated_at: new Date().toISOString() });

  const issues: Issue[] = [];
  let fixed = 0;
  let scanned = 0;

  try {
    const since = new Date(now - LOOKBACK_DAYS * 86400000).toISOString();
    const { data: orders, error } = await admin
      .from("orders")
      .select("id, order_number, status, subtotal, shipping_cost, tax, total, discount_amount, promo_code, shipping_address_id, created_at, deleted_at")
      .gte("created_at", since)
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(MAX_ORDERS);
    if (error) throw new Error(`orders query failed: ${error.message}`);

    for (const o of orders ?? []) {
      scanned++;
      const { data: items, error: iErr } = await admin
        .from("order_items")
        .select("id, quantity, unit_price, total_price, product_name")
        .eq("order_id", o.id);
      if (iErr) {
        issues.push({ orderNumber: o.order_number, kind: "Items unreadable", detail: iErr.message, action: "needs review" });
        continue;
      }

      if (!items || items.length === 0) {
        issues.push({ orderNumber: o.order_number, kind: "No line items", detail: `total ${money(cents(o.total))} with zero items`, action: "needs review" });
        continue;
      }

      // Fix per-line totals first (unit_price × quantity).
      for (const it of items) {
        const expectedLine = cents(it.unit_price) * Number(it.quantity);
        if (cents(it.total_price) !== expectedLine) {
          const { error: uErr } = await admin.from("order_items")
            .update({ total_price: expectedLine / 100 }).eq("id", it.id);
          if (uErr) {
            issues.push({ orderNumber: o.order_number, kind: "Line total mismatch", detail: `${it.product_name}: ${uErr.message}`, action: "needs review" });
          } else {
            fixed++;
            issues.push({
              orderNumber: o.order_number, kind: "Line total mismatch",
              detail: `${it.product_name}: ${money(cents(it.total_price))} → ${money(expectedLine)}`,
              action: "auto-fixed",
            });
          }
        }
      }

      const subtotal = items.reduce((s, it) => s + cents(it.unit_price) * Number(it.quantity), 0);
      const itemCount = items.reduce((s, it) => s + Number(it.quantity), 0);

      // Recompute the discount exactly like create-order/create-payment:
      // stacked GLP60+BULK50 buckets, a single percent code, or the 10%
      // bulk discount — then take the larger of promo vs bulk.
      const requestedCodes = (o.promo_code ?? "")
        .toUpperCase().trim().split(/[+,\s]+/).filter(Boolean);
      const unknownCodes = requestedCodes.filter(
        (c) => !STACKABLE_CODES.has(c) && !(c in PROMO_CODES));
      if (unknownCodes.length > 0) {
        issues.push({
          orderNumber: o.order_number, kind: "Unknown promo code",
          detail: `code(s) ${unknownCodes.join(", ")} not in promo table — skipping money rewrite`,
          action: "needs review",
        });
        continue;
      }

      const glpSubtotal = items.reduce(
        (s, it) => s + (GLP_NAME_RE.test(it.product_name ?? "") ? cents(it.unit_price) * Number(it.quantity) : 0), 0);
      const nonGlpSubtotal = subtotal - glpSubtotal;
      const glp60Active = requestedCodes.includes(GLP60_CODE);
      const bulk50Active = requestedCodes.includes(BULK50_CODE);
      const stackActive = glp60Active || bulk50Active;

      let promoDiscount = 0;
      if (stackActive) {
        // The code was validated at order time; recompute per stored buckets.
        promoDiscount =
          (glp60Active ? Math.round((glpSubtotal * 60) / 100) : 0) +
          (bulk50Active ? Math.round((nonGlpSubtotal * 50) / 100) : 0);
      } else {
        const code = requestedCodes[0] ?? "";
        const percent = PROMO_CODES[code];
        if (percent) {
          if (MIN_ORDER_CODES[code] && subtotal < MIN_ORDER_CODES[code] * 100) {
            issues.push({
              orderNumber: o.order_number, kind: "Promo below minimum",
              detail: `${code} requires $${MIN_ORDER_CODES[code]} subtotal but order is ${money(subtotal)}`,
              action: "needs review",
            });
            continue;
          }
          promoDiscount = Math.round((subtotal * percent) / 100);
        }
      }
      const bulkDiscount =
        !stackActive && itemCount >= BULK_THRESHOLD_ITEMS ? Math.round(subtotal * 0.10) : 0;
      // Stack rule (matches create-order): take the larger of promo OR bulk.
      const discount = Math.max(promoDiscount, bulkDiscount);
      const discounted = Math.max(0, subtotal - discount);

      // Preserve the shipping tier the order was placed with (express vs standard).
      const paidShipping = cents(o.shipping_cost);
      const express = paidShipping === 1499 || paidShipping === 2499;
      const shipping = express
        ? (discounted >= FREE_SHIPPING_CENTS ? 1499 : 2499)
        : (discounted >= FREE_SHIPPING_CENTS ? 0 : 999);
      const tax = Math.round(discounted * TAX_RATE);
      const total = discounted + shipping + tax;

      const drift =
        cents(o.subtotal) !== subtotal ||
        cents(o.discount_amount) !== discount ||
        paidShipping !== shipping ||
        cents(o.tax) !== tax ||
        cents(o.total) !== total;

      if (drift) {
        const before = `sub ${money(cents(o.subtotal))} / disc ${money(cents(o.discount_amount))} / ship ${money(paidShipping)} / tax ${money(cents(o.tax))} / total ${money(cents(o.total))}`;
        const after = `sub ${money(subtotal)} / disc ${money(discount)} / ship ${money(shipping)} / tax ${money(tax)} / total ${money(total)}`;
        // Safety guard: never auto-raise what a customer owes. If the
        // recomputed total is HIGHER than what is stored, a human reviews it
        // (e.g. a legit deal the recomputation cannot see).
        if (total > cents(o.total)) {
          issues.push({ orderNumber: o.order_number, kind: "Total mismatch", detail: `${before} → ${after} (recomputed higher — not auto-applied)`, action: "needs review" });
        } else {
          const { error: uErr } = await admin.from("orders").update({
            subtotal: subtotal / 100,
            discount_amount: discount / 100,
            shipping_cost: shipping / 100,
            tax: tax / 100,
            total: total / 100,
          }).eq("id", o.id);
          if (uErr) {
            issues.push({ orderNumber: o.order_number, kind: "Total mismatch", detail: `${before} → ${after} (update failed: ${uErr.message})`, action: "needs review" });
          } else {
            fixed++;
            issues.push({ orderNumber: o.order_number, kind: "Total mismatch", detail: `${before} → ${after}`, action: "auto-fixed" });
          }
        }
      }

      if (!o.shipping_address_id) {
        issues.push({ orderNumber: o.order_number, kind: "No shipping address", detail: `status ${o.status}`, action: "needs review" });
      }

      const ageHours = (now - new Date(o.created_at).getTime()) / 3600000;
      if (o.status === "pending" && ageHours > STUCK_PENDING_HOURS) {
        issues.push({
          orderNumber: o.order_number, kind: "Stuck pending",
          detail: `pending ${Math.round(ageHours)}h since ${et(o.created_at)} ET`,
          action: "needs review",
        });
      }
    }

    if (issues.length > 0) await sendReport(issues, scanned, fixed);

    return new Response(JSON.stringify({ scanned, fixed, needsReview: issues.length - fixed, issues }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("order-health-scan failed:", err);
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } finally {
    await admin.from("internal_config")
      .upsert({ key: LOCK_KEY, value: "0", updated_at: new Date().toISOString() });
  }
});
