import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface IncomingItem {
  product_id: string | number;
  quantity: number;
  product_image?: string | null;
}

interface Body {
  items: IncomingItem[];
  promo_code?: string | null;
  shipping_method?: "standard" | "express";
  shipping_address_id?: string | null;
  notes?: string | null;
}

// Promo codes (kept in sync with create-payment).
const VALID_PROMO_CODES: Record<string, number> = {
  PEPTIDE10: 10, RESEARCH20: 20, NEWCUSTOMER: 15, FRIEND10: 10, FUEL10: 10, HEALTH10: 10, HEALTH15: 15,
  FIRST20: 20, ASH10: 10, GRANT10: 10, ALISHA10: 10, JK35: 35, JK30: 30, JK20: 20, AK20: 20,
  KK20: 20, MARG10: 10, FIT15: 15, MD15: 15, JMK15: 15, JMK20: 20, "20OFF": 20, "30OFF": 30,
  // 60% off Retatrutide/Tirzepatide when their subtotal is above $10,000
  GLP60: 60,
};

const GLP60_CODE = "GLP60";
const GLP60_MIN_SUBTOTAL = 10000;
// BULK50: 50% off all non-Retatrutide/Tirzepatide peptides when their subtotal exceeds $10,000.
// Stacks with GLP60 only.
const BULK50_CODE = "BULK50";
const BULK50_MIN_SUBTOTAL = 10000;
const STACKABLE_CODES = new Set([GLP60_CODE, BULK50_CODE]);

// Minimum-order promo codes: rejected if the subtotal is below the threshold.
const MIN_ORDER_CODES: Record<string, number> = {
  JMK20: 600,
};
const FIRST_ORDER_ONLY_CODES = new Set(["FIRST20"]);
// All 20% codes discount everything except HGH (owner rule, Nov 14 2026):
// the discount applies to non-HGH items only, HGH stays full price.
const HGH_EXCLUDED_CODES = new Set(["RESEARCH20", "FIRST20", "JK20", "AK20", "KK20", "20OFF", "JMK20", "30OFF"]);
const isHghItemName = (name: string) => /\bhgh\b/i.test(name);

function bad(status: number, error: string) {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function handleRequest(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return bad(405, "Method not allowed");

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
  const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  // Authenticate caller
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return bad(401, "Unauthorized");
  const userClient = createClient(SUPABASE_URL, ANON, {
    global: { headers: { Authorization: authHeader } },
  });
  const token = authHeader.replace("Bearer ", "");
  const { data: claimsData, error: claimsErr } = await userClient.auth.getClaims(token);
  if (claimsErr || !claimsData?.claims?.sub) return bad(401, "Unauthorized");
  const userId = claimsData.claims.sub as string;

  let body: Body;
  try {
    body = await req.json();
  } catch {
    return bad(400, "Invalid JSON");
  }

  if (!body?.items || !Array.isArray(body.items) || body.items.length === 0 || body.items.length > 50) {
    return bad(400, "Invalid items");
  }

  // Normalize and validate items
  const normalized: { product_id: number; quantity: number; product_image: string | null }[] = [];
  for (const it of body.items) {
    const pid = typeof it.product_id === "string" ? parseInt(it.product_id, 10) : it.product_id;
    const qty = Number(it.quantity);
    if (!Number.isFinite(pid) || !Number.isInteger(pid) || pid <= 0) return bad(400, "Invalid product_id");
    if (!Number.isFinite(qty) || !Number.isInteger(qty) || qty <= 0 || qty > 100) return bad(400, "Invalid quantity");
    normalized.push({
      product_id: pid,
      quantity: qty,
      product_image: typeof it.product_image === "string" ? it.product_image.slice(0, 500) : null,
    });
  }

  const admin = createClient(SUPABASE_URL, SERVICE);

  // Look up authoritative prices
  const ids = Array.from(new Set(normalized.map((i) => i.product_id)));
  const { data: products, error: pErr } = await admin
    .from("products")
    .select("id, name, price")
    .in("id", ids);
  if (pErr) {
    console.error("products lookup failed", pErr);
    return bad(500, "Pricing lookup failed");
  }
  const byId = new Map<number, { id: number; name: string; price: number }>(
    (products ?? []).map((p: any) => [p.id as number, { id: p.id, name: p.name, price: Number(p.price) }]),
  );

  // Reject carts containing products that no longer exist, with a clear message.
  const missing = ids.filter((id) => !byId.has(id));
  if (missing.length > 0) {
    console.error("unknown products in cart", missing);
    return bad(
      400,
      "One or more items in your cart are no longer available. Please remove them and try again.",
    );
  }

  // Build authoritative order items
  let subtotal = 0;
  let hghSubtotal = 0;
  let b2g1Discount = 0;
  const B2G1_ELIGIBLE_IDS = new Set<number>([]); // B2G1 offer discontinued
  const eligibleUnits: number[] = [];
  const orderItems = normalized.map((i) => {
    const p = byId.get(i.product_id)!;
    const unit = Number(p.price);
    const total = +(unit * i.quantity).toFixed(2);
    subtotal += total;
    if (isHghItemName(p.name)) hghSubtotal += total;
    if (B2G1_ELIGIBLE_IDS.has(p.id)) {
      for (let k = 0; k < i.quantity; k++) eligibleUnits.push(unit);
    }
    return {
      product_id: String(p.id),
      product_name: p.name,
      product_image: i.product_image,
      quantity: i.quantity,
      unit_price: unit,
      total_price: total,
    };
  });
  subtotal = +subtotal.toFixed(2);
  eligibleUnits.sort((a, b) => a - b);
  const eligibleSubtotal = +eligibleUnits.reduce((s, u) => s + u, 0).toFixed(2);
  const b2g1FreeCount = Math.floor(eligibleUnits.length / 3);
  b2g1Discount = +eligibleUnits.slice(0, b2g1FreeCount).reduce((s, u) => s + u, 0).toFixed(2);
  b2g1Discount = +b2g1Discount.toFixed(2);

  const nonEligibleSubtotal = +Math.max(0, subtotal - eligibleSubtotal).toFixed(2);
  const requestedCodes = (typeof body.promo_code === "string" ? body.promo_code : "")
    .toUpperCase()
    .trim()
    .slice(0, 100)
    .split(/[+,\s]+/)
    .filter(Boolean);
  const stackRequested = requestedCodes.filter((c) => STACKABLE_CODES.has(c));
  const singleRequested = requestedCodes.filter((c) => !STACKABLE_CODES.has(c));

  // GLP60: 60% off Retatrutide/Tirzepatide when their subtotal exceeds $10,000. Replaces B2G1/bulk.
  const glp60Active = stackRequested.includes(GLP60_CODE) && eligibleSubtotal > GLP60_MIN_SUBTOTAL;
  if (glp60Active) b2g1Discount = 0;
  // BULK50: 50% off non-GLP peptides above $10,000; combines with GLP60 only.
  const bulk50Active =
    stackRequested.includes(BULK50_CODE) &&
    nonEligibleSubtotal > BULK50_MIN_SUBTOTAL &&
    (glp60Active || b2g1Discount === 0);
  const stackActive = glp60Active || bulk50Active;
  const subtotalAfterDeal = +Math.max(0, subtotal - b2g1Discount).toFixed(2);

  // ===== Server-side discount, shipping, and tax computation =====
  // Validate promo code server-side (never trust the client).
  let promoDiscount = 0;
  const rawCode = stackRequested.length > 0 ? "" : (singleRequested[0] ?? "");
  const promoPercent = rawCode ? VALID_PROMO_CODES[rawCode] ?? 0 : 0;
  if (stackRequested.includes(GLP60_CODE) && !glp60Active) {
    return bad(400, `GLP60 requires over $${GLP60_MIN_SUBTOTAL} of Retatrutide or Tirzepatide`);
  }
  if (stackRequested.includes(BULK50_CODE) && !bulk50Active) {
    return bad(400, `BULK50 requires over $${BULK50_MIN_SUBTOTAL} of peptides excluding Retatrutide and Tirzepatide`);
  }
  if (stackActive) {
    promoDiscount = +(
      (glp60Active ? (eligibleSubtotal * 60) / 100 : 0) +
      (bulk50Active ? (nonEligibleSubtotal * 50) / 100 : 0)
    ).toFixed(2);
  } else if (b2g1Discount === 0 && promoPercent > 0) {
    // Minimum-order check
    if (MIN_ORDER_CODES[rawCode] && subtotal < MIN_ORDER_CODES[rawCode]) {
      return bad(400, `Minimum order of $${MIN_ORDER_CODES[rawCode]} required for ${rawCode}`);
    }
    let allowed = true;
    if (FIRST_ORDER_ONLY_CODES.has(rawCode)) {
      // First-order-only: deny if this user already has a non-cancelled order.
      const { data: prior } = await admin
        .from("orders")
        .select("id")
        .eq("user_id", userId)
        .not("status", "in", "(pending,cancelled)")
        .is("deleted_at", null)
        .limit(1);
      allowed = !Array.isArray(prior) || prior.length === 0;
      // Guest checkout logs are not checked: their email is caller-supplied and
      // could be used to block another shopper's first-order discount.
      if (!allowed) {
        return bad(400, `${rawCode} is valid for first-time customers only. This account already has a prior order.`);
      }
    }
    if (allowed) {
      // 20% codes skip HGH: discount the non-HGH subtotal only.
      const discountBase = HGH_EXCLUDED_CODES.has(rawCode)
        ? Math.max(0, subtotalAfterDeal - hghSubtotal)
        : subtotalAfterDeal;
      promoDiscount = +((discountBase * promoPercent) / 100).toFixed(2);
    }
  }

  // Bulk discount removed — only promo codes apply.
  const bulkDiscount = 0;

  // Stack rule (matches create-payment): take the larger of promo OR bulk.
  const discount = Math.max(promoDiscount, bulkDiscount);
  const appliedPromoCode = promoDiscount > 0 && promoDiscount >= bulkDiscount
    ? (stackActive
        ? [...(glp60Active ? [GLP60_CODE] : []), ...(bulk50Active ? [BULK50_CODE] : [])].join("+")
        : rawCode)
    : null;
  const discountedSubtotal = +Math.max(0, subtotalAfterDeal - discount).toFixed(2);

  // Shipping: standard or express, free standard when subtotal >= $300.
  const method = body.shipping_method === "express" ? "express" : "standard";
  let shippingCost: number;
  if (method === "express") {
    shippingCost = discountedSubtotal >= 300 ? 14.99 : 24.99;
  } else {
    shippingCost = discountedSubtotal >= 300 ? 0 : 9.99;
  }

  // Tax applies to the discounted subtotal only — shipping is not taxed.
  const tax = +(discountedSubtotal * 0.08625).toFixed(2);
  const total = +(discountedSubtotal + shippingCost + tax).toFixed(2);

  // Generate order number
  const { data: orderNumData } = await admin.rpc("generate_order_number");
  const orderNumber = (orderNumData as string) || `AF-${Date.now()}`;

  const { data: order, error: oErr } = await admin
    .from("orders")
    .insert({
      user_id: userId,
      order_number: orderNumber,
      subtotal,
      promo_code: appliedPromoCode,
      discount_amount: +(discount + b2g1Discount).toFixed(2),
      shipping_cost: shippingCost,
      tax,
      total,
      shipping_address_id: body.shipping_address_id ?? null,
      notes: typeof body.notes === "string" ? body.notes.slice(0, 1000) : null,
      status: "pending",
    })
    .select()
    .single();
  if (oErr || !order) {
    console.error("order insert failed", oErr);
    return bad(500, "Failed to create order");
  }

  const { error: iErr } = await admin
    .from("order_items")
    .insert(orderItems.map((oi) => ({ order_id: order.id, ...oi })));
  if (iErr) {
    console.error("order_items insert failed", iErr);
    // Best-effort cleanup
    await admin.from("orders").delete().eq("id", order.id);
    return bad(500, "Failed to create order items");
  }

  return new Response(JSON.stringify({ order }), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  try {
    return await handleRequest(req);
  } catch (err) {
    console.error("create-order unhandled error", err);
    return bad(500, "We couldn't place your order right now. Please try again or contact support.");
  }
});