import { createClient } from "npm:@supabase/supabase-js@2.57.2";

// Daily promo-code integrity check.
// Runs every active promo code (plus bulk, min-order and shipping rules)
// through the real create-payment pricing engine in dry-run mode and compares
// the result against independently computed expected math. Emails an alert
// when anything drifts.

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const SITE_ORIGIN = "https://www.aminofuellabs.com";
const ALERT_TO = "info@aminofuellabs.com";
const ALERT_FROM = "Promo Monitor <info@aminofuellabs.com>";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

// Canonical promo table — must match create-payment / create-order / send-order-email.
const PROMO_CODES: Record<string, number> = {
  PEPTIDE10: 10, RESEARCH20: 20, NEWCUSTOMER: 15, FRIEND10: 10, FUEL10: 10, HEALTH10: 10, HEALTH15: 15,
  FIRST20: 20, ASH10: 10, GRANT10: 10, ALISHA10: 10, JK35: 35, JK30: 30, JK20: 20, AK20: 20,
  KK20: 20, MARG10: 10, FIT15: 15, MD15: 15, JMK15: 15, JMK20: 20, "20OFF": 20, "30OFF": 30,
};
const MIN_ORDER_CODES: Record<string, number> = { JMK20: 600 };
// All 20% codes skip HGH (owner rule, Nov 14 2026): discount applies to non-HGH items only.
const HGH_EXCLUDED_CODES = new Set(["RESEARCH20", "FIRST20", "JK20", "AK20", "KK20", "20OFF", "JMK20", "30OFF"]);
const B2G1_ELIGIBLE_IDS = [12, 13, 39, 15, 38];
const TAX_RATE = 0.08625;
const FREE_SHIPPING_CENTS = 30000;

type Result = { check: string; ok: boolean; detail: string };

interface DryRun {
  promoCode: string | null;
  subtotalCents: number;
  b2g1Cents: number;
  appliedDiscountCents: number;
  totalDiscountCents: number;
  discountedSubtotalCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
}

async function priceCart(
  items: { id: number; name: string; price: string; quantity: number }[],
  promoCode: string | null,
  shippingMethod: "standard" | "express" = "standard",
): Promise<DryRun> {
  // Retry transient gateway/cold-boot failures (502/503/504) so the daily
  // monitor doesn't report a false outage while the worker is redeploying.
  let lastError = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise((r) => setTimeout(r, 750 * attempt));
    const res = await fetch(`${SUPABASE_URL}/functions/v1/create-payment`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: SITE_ORIGIN },
      body: JSON.stringify({ items, promoCode, shippingMethod, dryRun: true }),
    });
    const text = await res.text();
    if (res.ok) return JSON.parse(text) as DryRun;
    lastError = `create-payment ${res.status}: ${text.slice(0, 200)}`;
    if (res.status < 500) break;
  }
  throw new Error(lastError);
}

function expected(subtotalCents: number, discountCents: number, shippingMethod: "standard" | "express") {
  const discounted = Math.max(0, subtotalCents - discountCents);
  const shipping = shippingMethod === "express"
    ? (discounted >= FREE_SHIPPING_CENTS ? 1499 : 2499)
    : (discounted >= FREE_SHIPPING_CENTS ? 0 : 999);
  const tax = Math.round(discounted * TAX_RATE);
  return { discounted, shipping, tax, total: discounted + shipping + tax };
}

const money = (c: number) => `$${(c / 100).toFixed(2)}`;

async function sendAlert(failures: Result[], all: Result[]) {
  if (!RESEND_API_KEY) {
    console.error("Missing RESEND_API_KEY — cannot send alert");
    return;
  }
  const rows = (rs: Result[]) =>
    rs.map((r) =>
      `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee">${r.ok ? "✅" : "❌"}</td><td style="padding:6px 10px;border-bottom:1px solid #eee;font-family:monospace">${r.check}</td><td style="padding:6px 10px;border-bottom:1px solid #eee;color:#555">${r.detail}</td></tr>`
    ).join("");
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:720px;margin:auto;padding:20px;color:#111">
      <h2 style="color:#b91c1c;margin:0 0 6px">Amino Fuel Labs — Promo Code Check FAILED</h2>
      <p style="margin:0 0 14px;color:#555">${failures.length} of ${all.length} checks failed at ${new Date().toISOString()}</p>
      <h3 style="margin:18px 0 6px">Failures</h3>
      <table style="width:100%;border-collapse:collapse;font-size:14px">${rows(failures)}</table>
      <h3 style="margin:24px 0 6px">All checks</h3>
      <table style="width:100%;border-collapse:collapse;font-size:13px">${rows(all)}</table>
    </div>`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${RESEND_API_KEY}`,
    },

    body: JSON.stringify({
      from: ALERT_FROM,
      to: [ALERT_TO],
      subject: `🚨 AminoFuel promo codes: ${failures.length} failure(s)`,
      html,
    }),
  });
  if (!res.ok) console.error("Resend alert failed:", res.status); // provider body may echo recipient addresses
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const expectedSecret = Deno.env.get("HEALTH_CHECK_SECRET");
  // The scheduled job authenticates with a rotatable secret held in internal_config.
  let cronSecret: string | null = null;
  try {
    const cfg = createClient(SUPABASE_URL, SERVICE);
    const { data } = await cfg
      .from("internal_config")
      .select("value")
      .eq("key", "promo_check_secret")
      .maybeSingle();
    cronSecret = (data?.value as string) ?? null;
  } catch (_e) {
    cronSecret = null;
  }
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

  const startedAt = new Date().toISOString();
  const results: Result[] = [];
  const admin = createClient(SUPABASE_URL, SERVICE);

  // Pick a real, non-B2G1-eligible, non-HGH product to build synthetic carts with
  // (HGH is excluded from 20% codes, so it can't be the generic test product).
  const { data: products, error: pErr } = await admin
    .from("products")
    .select("id, name, price")
    .not("id", "in", `(${B2G1_ELIGIBLE_IDS.join(",")})`)
    .neq("name", "HGH")
    .order("price", { ascending: false })
    .limit(1);
  const { data: hghProducts } = await admin
    .from("products")
    .select("id, name, price")
    .eq("name", "HGH")
    .limit(1);
  const { data: b2g1Products } = await admin
    .from("products")
    .select("id, name, price")
    .in("id", B2G1_ELIGIBLE_IDS)
    .limit(1);

  if (pErr || !products?.length) {
    results.push({ check: "PRODUCT LOOKUP", ok: false, detail: pErr?.message ?? "no products" });
  } else {
    const p = products[0] as { id: number; name: string; price: number };
    const unitCents = Math.round(Number(p.price) * 100);
    const cart = (qty: number) => [{ id: p.id, name: p.name, price: `$${Number(p.price)}`, quantity: qty }];

    // 1. Baseline (no promo) — 1 unit, standard shipping.
    try {
      const r = await priceCart(cart(1), null);
      const e = expected(unitCents, 0, "standard");
      const ok = r.subtotalCents === unitCents && r.totalDiscountCents === 0 &&
        r.shippingCents === e.shipping && r.taxCents === e.tax && r.totalCents === e.total;
      results.push({
        check: "BASELINE no promo",
        ok,
        detail: ok ? `total ${money(r.totalCents)}` : `got ${money(r.totalCents)} expected ${money(e.total)}`,
      });
    } catch (err) {
      results.push({ check: "BASELINE no promo", ok: false, detail: (err as Error).message });
    }

    // 2. Every promo code applies its exact percentage before shipping and tax.
    for (const [code, percent] of Object.entries(PROMO_CODES)) {
      // Size the cart so min-order codes qualify, keeping item count below the bulk (5+) threshold.
      const min = MIN_ORDER_CODES[code] ?? 0;
      let qty = 1;
      while (qty < 4 && unitCents * qty < min * 100) qty++;
      try {
        const r = await priceCart(cart(qty), code);
        const subtotal = unitCents * qty;
        const promoCents = Math.round((subtotal * percent) / 100);
        const e = expected(subtotal, promoCents, "standard");
        const ok = r.promoCode === code && r.totalDiscountCents === promoCents &&
          r.discountedSubtotalCents === e.discounted && r.shippingCents === e.shipping &&
          r.taxCents === e.tax && r.totalCents === e.total;
        results.push({
          check: `PROMO ${code} (${percent}%)`,
          ok,
          detail: ok
            ? `-${money(promoCents)} → total ${money(r.totalCents)}`
            : `discount ${money(r.totalDiscountCents)} expected ${money(promoCents)}; total ${money(r.totalCents)} expected ${money(e.total)}`,
        });
      } catch (err) {
        results.push({ check: `PROMO ${code}`, ok: false, detail: (err as Error).message });
      }
    }

    // 3. Invalid code must be rejected (no discount).
    try {
      const r = await priceCart(cart(1), "TOTALLYFAKECODE");
      const ok = r.promoCode === null && r.totalDiscountCents === 0;
      results.push({ check: "INVALID CODE rejected", ok, detail: ok ? "no discount applied" : `discount ${money(r.totalDiscountCents)}` });
    } catch (err) {
      results.push({ check: "INVALID CODE rejected", ok: false, detail: (err as Error).message });
    }

    // 4. Min-order code below its threshold must not discount.
    for (const [code, min] of Object.entries(MIN_ORDER_CODES)) {
      try {
        const r = await priceCart([{ id: p.id, name: p.name, price: `$${Number(p.price)}`, quantity: 1 }], code);
        const belowMin = unitCents < min * 100;
        const ok = !belowMin || r.totalDiscountCents === 0;
        results.push({
          check: `MIN ORDER ${code} ($${min})`,
          ok,
          detail: belowMin
            ? (ok ? "correctly rejected below minimum" : `applied ${money(r.totalDiscountCents)} below minimum`)
            : "cart above minimum — skipped",
        });
      } catch (err) {
        results.push({ check: `MIN ORDER ${code}`, ok: false, detail: (err as Error).message });
      }
    }

    // 5. Bulk discount (10% at 5+ items) applies when no promo is used.
    try {
      const r = await priceCart(cart(5), null);
      const subtotal = unitCents * 5;
      const bulk = Math.round(subtotal * 0.10);
      const e = expected(subtotal, bulk, "standard");
      const ok = r.totalDiscountCents === bulk && r.totalCents === e.total;
      results.push({
        check: "BULK 10% at 5 items",
        ok,
        detail: ok ? `-${money(bulk)}` : `got ${money(r.totalDiscountCents)} expected ${money(bulk)}`,
      });
    } catch (err) {
      results.push({ check: "BULK 10% at 5 items", ok: false, detail: (err as Error).message });
    }

    // 5b. 20% codes skip HGH: HGH-only cart gets no discount; mixed cart discounts non-HGH items only.
    if (hghProducts?.length) {
      const h = hghProducts[0] as { id: number; name: string; price: number };
      const hUnit = Math.round(Number(h.price) * 100);
      const hghCart = [{ id: h.id, name: h.name, price: `$${Number(h.price)}`, quantity: 1 }];
      const mixedCart = [...hghCart, { id: p.id, name: p.name, price: `$${Number(p.price)}`, quantity: 1 }];
      const code20 = [...HGH_EXCLUDED_CODES][0];
      try {
        const rHgh = await priceCart(hghCart, code20);
        const okHgh = rHgh.totalDiscountCents === 0;
        results.push({
          check: "20% CODE skips HGH (HGH-only cart)",
          ok: okHgh,
          detail: okHgh ? "no discount on HGH" : `discount ${money(rHgh.totalDiscountCents)} expected $0.00`,
        });
        const rMixed = await priceCart(mixedCart, code20);
        const expectedMixed = Math.round((unitCents * 20) / 100);
        const okMixed = rMixed.totalDiscountCents === expectedMixed;
        results.push({
          check: "20% CODE skips HGH (mixed cart)",
          ok: okMixed,
          detail: okMixed
            ? `-${money(expectedMixed)} on non-HGH item only`
            : `discount ${money(rMixed.totalDiscountCents)} expected ${money(expectedMixed)}`,
        });
      } catch (err) {
        results.push({ check: "20% CODE skips HGH", ok: false, detail: (err as Error).message });
      }
    }

    // 6. Express shipping still charges after the discount, and tax excludes shipping.
    try {
      const r = await priceCart(cart(1), "FUEL10", "express");
      const promoCents = Math.round((unitCents * 10) / 100);
      const e = expected(unitCents, promoCents, "express");
      const ok = r.shippingCents === e.shipping && r.taxCents === e.tax && r.totalCents === e.total;
      results.push({
        check: "ORDER OF OPS discount→shipping→tax",
        ok,
        detail: ok
          ? `ship ${money(r.shippingCents)}, tax ${money(r.taxCents)}`
          : `ship ${money(r.shippingCents)}/${money(e.shipping)}, tax ${money(r.taxCents)}/${money(e.tax)}`,
      });
    } catch (err) {
      results.push({ check: "ORDER OF OPS discount→shipping→tax", ok: false, detail: (err as Error).message });
    }
  }

  // 8. High-tier stackable codes: GLP60 (Reta/Tirz > $10k) and BULK50 (everything else > $10k).
  if (b2g1Products?.length && products?.length) {
    const bp = b2g1Products[0] as { id: number; name: string; price: number };
    const np = products[0] as { id: number; name: string; price: number };
    const gUnit = Math.round(Number(bp.price) * 100);
    const nUnit = Math.round(Number(np.price) * 100);
    const gQty = Math.floor(1_000_000 / gUnit) + 1;
    const nQty = Math.floor(1_000_000 / nUnit) + 1;
    const gLine = (q: number) => ({ id: bp.id, name: bp.name, price: `$${Number(bp.price)}`, quantity: q });
    const nLine = (q: number) => ({ id: np.id, name: np.name, price: `$${Number(np.price)}`, quantity: q });

    const stackChecks: { name: string; run: () => Promise<Result> }[] = [
      {
        name: "GLP60 60% above $10k",
        run: async () => {
          const sub = gUnit * gQty;
          const disc = Math.round((sub * 60) / 100);
          const r = await priceCart([gLine(gQty)], "GLP60");
          const e = expected(sub, disc, "standard");
          const ok = r.promoCode === "GLP60" && r.totalDiscountCents === disc && r.totalCents === e.total;
          return { check: "GLP60 60% above $10k", ok, detail: ok ? `-${money(disc)}` : `got ${money(r.totalDiscountCents)} expected ${money(disc)}` };
        },
      },
      {
        name: "GLP60 rejected below $10k",
        run: async () => {
          const r = await priceCart([gLine(3)], "GLP60");
          const ok = r.promoCode === null && r.appliedDiscountCents === 0;
          return { check: "GLP60 rejected below $10k", ok, detail: ok ? "correctly rejected" : `promo ${r.promoCode} discount ${money(r.appliedDiscountCents)}` };
        },
      },
      {
        name: "BULK50 50% above $10k",
        run: async () => {
          const sub = nUnit * nQty;
          const disc = Math.round((sub * 50) / 100);
          const r = await priceCart([nLine(nQty)], "BULK50");
          const e = expected(sub, disc, "standard");
          const ok = r.promoCode === "BULK50" && r.totalDiscountCents === disc && r.totalCents === e.total;
          return { check: "BULK50 50% above $10k", ok, detail: ok ? `-${money(disc)}` : `got ${money(r.totalDiscountCents)} expected ${money(disc)}` };
        },
      },
      {
        name: "BULK50 rejected below $10k",
        run: async () => {
          const r = await priceCart([nLine(2)], "BULK50");
          const ok = r.promoCode === null && r.appliedDiscountCents === 0;
          return { check: "BULK50 rejected below $10k", ok, detail: ok ? "correctly rejected" : `promo ${r.promoCode} discount ${money(r.appliedDiscountCents)}` };
        },
      },
      {
        name: "GLP60+BULK50 stack",
        run: async () => {
          const gSub = gUnit * gQty;
          const nSub = nUnit * nQty;
          const disc = Math.round((gSub * 60) / 100) + Math.round((nSub * 50) / 100);
          const r = await priceCart([gLine(gQty), nLine(nQty)], "GLP60+BULK50");
          const e = expected(gSub + nSub, disc, "standard");
          const ok = Math.abs(r.totalDiscountCents - disc) <= 2 && Math.abs(r.totalCents - e.total) <= 3;
          return { check: "GLP60+BULK50 stack", ok, detail: ok ? `${r.promoCode} -${money(r.totalDiscountCents)}` : `got ${money(r.totalDiscountCents)} expected ${money(disc)}` };
        },
      },
      {
        name: "GLP60 + non-stackable code ignored",
        run: async () => {
          const sub = gUnit * gQty;
          const disc = Math.round((sub * 60) / 100);
          const r = await priceCart([gLine(gQty)], "GLP60+FUEL10");
          const ok = r.promoCode === "GLP60" && r.totalDiscountCents === disc;
          return { check: "GLP60 + non-stackable code ignored", ok, detail: ok ? "only GLP60 applied" : `promo ${r.promoCode} discount ${money(r.totalDiscountCents)}` };
        },
      },
    ];

    for (const c of stackChecks) {
      try {
        results.push(await c.run());
      } catch (err) {
        results.push({ check: c.name, ok: false, detail: (err as Error).message });
      }
    }
  }

  const failures = results.filter((r) => !r.ok);
  console.log(`[promo-code-health] ${results.length - failures.length}/${results.length} passed`);
  for (const f of failures) console.error(`[promo-code-health] FAIL ${f.check}: ${f.detail}`);
  if (failures.length > 0) await sendAlert(failures, results);

  return new Response(
    JSON.stringify({
      startedAt,
      total: results.length,
      passed: results.length - failures.length,
      failed: failures.length,
      failures,
      results,
    }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
});
