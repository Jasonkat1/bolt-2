import Stripe from "https://esm.sh/stripe@18.5.0?target=deno";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

// Pre-computed CORS headers for allowed origins
const ALLOWED_ORIGINS = new Set([
  "https://amino-fuel.lovable.app",
  "https://www.aminofuellabs.com",
  "https://aminofuellabs.com",
  "https://id-preview--4e1c14eb-191a-4bf2-b4c0-ca479edaadc3.lovable.app",
  "https://4e1c14eb-191a-4bf2-b4c0-ca479edaadc3.lovableproject.com",
  "http://localhost:5173",
  "http://localhost:8080",
]);

const DEFAULT_ORIGIN = "https://amino-fuel.lovable.app";

// Pre-initialize Stripe client at module level for connection reuse
let stripeClient: Stripe | null = null;

function getStripe(): Stripe {
  if (!stripeClient) {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) {
      throw new Error("Payment service configuration error");
    }
    stripeClient = new Stripe(stripeKey, { 
      apiVersion: "2025-08-27.basil",
      httpClient: Stripe.createFetchHttpClient(),
    });
  }
  return stripeClient;
}

function getCorsHeaders(origin: string | null): Record<string, string> {
  const allowedOrigin = origin && ALLOWED_ORIGINS.has(origin) ? origin : DEFAULT_ORIGIN;
  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
}

// All 20% codes discount everything except HGH (owner rule, Nov 14 2026):
// the discount applies to non-HGH items only, HGH stays full price.
const HGH_EXCLUDED_CODES = new Set(["RESEARCH20", "FIRST20", "JK20", "AK20", "KK20", "20OFF", "JMK20", "30OFF"]);
const isHghItemName = (name: string) => /\bhgh\b/i.test(name);

// Valid promo codes stored server-side
const VALID_PROMO_CODES: Record<string, number> = {
  "PEPTIDE10": 10,
  "RESEARCH20": 20,
  "NEWCUSTOMER": 15,
  "FRIEND10": 10,
  "FUEL10": 10,
  
  "HEALTH10": 10,
  "HEALTH15": 15,
  "FIRST20": 20,
  "ASH10": 10,
  "GRANT10": 10,
  "ALISHA10": 10,
  "JK35": 35,
  "JK30": 30,
  "JK20": 20,
  "AK20": 20,
  "KK20": 20,
  "MARG10": 10,
  "FIT15": 15,
  "MD15": 15,
  "JMK15": 15,
  "JMK20": 20,
  "20OFF": 20, "30OFF": 30,
  
  // 60% off Retatrutide/Tirzepatide when their subtotal is above $10,000
  "GLP60": 60,
};

// GLP-only code: applies to Retatrutide/Tirzepatide subtotal, replaces B2G1/bulk.
const GLP60_CODE = "GLP60";
const GLP60_MIN_SUBTOTAL_CENTS = 10000 * 100;

// BULK50: 50% off everything EXCEPT Retatrutide/Tirzepatide when that subtotal is above $10,000.
// Stacks with GLP60 only.
const BULK50_CODE = "BULK50";
const BULK50_MIN_SUBTOTAL_CENTS = 10000 * 100;
const STACKABLE_CODES = new Set([GLP60_CODE, BULK50_CODE]);

// Minimum-order promo codes: rejected if the subtotal is below the threshold.
const MIN_ORDER_CODES: Record<string, number> = {
  "JMK20": 600,
};

// Product-specific promo codes: only apply discount to matching product names
const PRODUCT_SPECIFIC_CODES: Record<string, string> = {};

// First-order-only promo codes: rejected if the email has a prior order
const FIRST_ORDER_ONLY_CODES = new Set(["FIRST20"]);

// Prior-order check is based ONLY on the signed-in caller's own account,
// never on a caller-supplied email, so it cannot be used to probe whether
// another person's email has ordered. Guests are not checked.
async function hasPriorOrderForCaller(req: Request): Promise<boolean> {
  try {
    const auth = req.headers.get("Authorization") ?? "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    if (!token) return false;
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) return false;
    const admin = createClient(supabaseUrl, serviceKey);
    const { data: userData, error } = await admin.auth.getUser(token);
    const uid = userData?.user?.id;
    if (error || !uid) return false;
    const { data: orders } = await admin
      .from("orders")
      .select("id")
      .eq("user_id", uid)
      .not("status", "in", "(pending,cancelled)")
      .is("deleted_at", null)
      .limit(1);
    return Array.isArray(orders) && orders.length > 0;
  } catch (err) {
    console.error("hasPriorOrderForCaller error:", err);
    return false;
  }
}

interface CartItem {
  id: number;
  name: string;
  price: string;
  quantity: number;
}

interface DiscountInfo {
  promoCode?: string;
  bulkDiscount?: number;      // Dollar amount
}

// Fast validation - avoid regex for simple checks
function validateCartItem(item: unknown): item is CartItem {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Record<string, unknown>;
  return (
    typeof obj.id === 'number' &&
    typeof obj.name === 'string' &&
    obj.name.length > 0 &&
    obj.name.length <= 200 &&
    typeof obj.price === 'string' &&
    obj.price.length <= 20 &&
    typeof obj.quantity === 'number' &&
    obj.quantity > 0 &&
    obj.quantity <= 100
  );
}

function validateEmail(email: unknown): boolean {
  if (!email) return true;
  if (typeof email !== 'string' || email.length > 254) return false;
  return email.includes('@') && email.includes('.');
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Reject requests from non-allowed origins (browsers enforce CORS, but
  // direct API callers bypass it — explicitly 403 here).
  if (!origin || !ALLOWED_ORIGINS.has(origin)) {
    return new Response(
      JSON.stringify({ error: "Forbidden", code: "FORBIDDEN" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 403 }
    );
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed", code: "METHOD_NOT_ALLOWED" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 405 }
    );
  }

  try {
    const stripe = getStripe();

    let body: { items?: unknown[]; email?: unknown; promoCode?: string; shippingMethod?: string; tax?: number; bulkDiscount?: number; dryRun?: boolean };
    try {
      body = await req.json();
    } catch {
      return new Response(
        JSON.stringify({ error: "Invalid request format", code: "INVALID_REQUEST" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    const { items, email, promoCode, shippingMethod: clientShippingMethod } = body;

    // Dry run: compute and return the authoritative pricing breakdown without
    // creating a Stripe session or logging the email. Used by the daily
    // promo-code health check.
    const dryRun = body.dryRun === true;

    // Normalize shipping method server-side. Only two valid values.
    const shippingMethod: "standard" | "express" =
      typeof clientShippingMethod === "string" && clientShippingMethod.toLowerCase() === "express"
        ? "express"
        : "standard";

    // Fast validation
    if (!items || !Array.isArray(items) || items.length === 0 || items.length > 50) {
      return new Response(
        JSON.stringify({ error: items?.length === 0 ? "Cart is empty" : "Invalid cart", code: "INVALID_CART" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    // Validate items
    for (const item of items) {
      if (!validateCartItem(item)) {
        return new Response(
          JSON.stringify({ error: "Invalid cart item", code: "INVALID_ITEM" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
        );
      }
    }

    if (!validateEmail(email)) {
      return new Response(
        JSON.stringify({ error: "Invalid email format", code: "INVALID_EMAIL" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    // Server-side promo code validation (partial — min order verified after subtotal is computed)
    let discountPercent = 0;
    let validatedPromoCode: string | null = null;
    // Codes may arrive stacked as "GLP60+BULK50" — only those two may combine.
    const requestedCodes = (typeof promoCode === "string" ? promoCode : "")
      .toUpperCase()
      .trim()
      .slice(0, 100)
      .split(/[+,\s]+/)
      .filter(Boolean);
    const stackRequested = requestedCodes.filter((c) => STACKABLE_CODES.has(c));
    const singleRequested = requestedCodes.filter((c) => !STACKABLE_CODES.has(c));
    let glp60Requested = stackRequested.includes(GLP60_CODE);
    let bulk50Requested = stackRequested.includes(BULK50_CODE);

    if (stackRequested.length === 0 && singleRequested.length > 0) {
      const upperCode = singleRequested[0];
      const discount = VALID_PROMO_CODES[upperCode];
      if (discount) {
        if (FIRST_ORDER_ONLY_CODES.has(upperCode)) {
          const prior = await hasPriorOrderForCaller(req);
          if (prior) {
            console.log(`Denied ${upperCode}: first-order rule`);
            return new Response(
              JSON.stringify({
                error: "This promo code isn't valid. First-order codes apply to new customers only.",
                code: "PROMO_INVALID",
              }),
              { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
            );
          }
          discountPercent = discount;
          validatedPromoCode = upperCode;
        } else {
          discountPercent = discount;
          validatedPromoCode = upperCode;
        }
      }
    }

    // ===== Authoritative server-side pricing =====
    // Look up canonical prices from the products table (ignore client-supplied prices).
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) {
      return new Response(
        JSON.stringify({ error: "Server configuration error", code: "CONFIG_ERROR" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
      );
    }
    const admin = createClient(supabaseUrl, serviceKey);
    const productIds = Array.from(new Set((items as CartItem[]).map((i) => i.id)));
    const { data: dbProducts, error: prodErr } = await admin
      .from("products")
      .select("id, name, price")
      .in("id", productIds);
    if (prodErr || !dbProducts) {
      console.error("products lookup failed", prodErr);
      return new Response(
        JSON.stringify({ error: "Pricing lookup failed", code: "PRICING_ERROR" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
      );
    }
    const productById = new Map<number, { id: number; name: string; priceCents: number }>(
      dbProducts.map((p: any) => [p.id as number, {
        id: p.id,
        name: p.name,
        priceCents: Math.round(Number(p.price) * 100),
      }])
    );

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
    let productSubtotalCents = 0;
    // Build authoritative cart and aggregate quantities per product (to compute B2G1 correctly)
    const qtyByProduct = new Map<number, number>();
    for (const item of items as CartItem[]) {
      const p = productById.get(item.id);
      if (!p) {
        return new Response(
          JSON.stringify({ error: "Invalid product in cart", code: "INVALID_PRODUCT" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
        );
      }
      productSubtotalCents += p.priceCents * item.quantity;
      qtyByProduct.set(item.id, (qtyByProduct.get(item.id) ?? 0) + item.quantity);
      lineItems.push({
        price_data: {
          currency: "usd",
          product_data: { name: p.name.slice(0, 200) },
          unit_amount: p.priceCents,
        },
        quantity: item.quantity,
      });
    }

    // Buy 2 Get 1 Free — Retatrutide + Tirzepatide products only.
    // Cheapest eligible unit(s) are free; not stackable with promo/bulk.
    const B2G1_ELIGIBLE_IDS = new Set<number>([]); // B2G1 offer discontinued
    const eligibleUnitCents: number[] = [];
    for (const item of items as CartItem[]) {
      if (!B2G1_ELIGIBLE_IDS.has(item.id)) continue;
      const p = productById.get(item.id);
      if (!p) continue;
      for (let i = 0; i < item.quantity; i++) eligibleUnitCents.push(p.priceCents);
    }
    eligibleUnitCents.sort((a, b) => a - b);
    const eligibleSubtotalCents = eligibleUnitCents.reduce((s, c) => s + c, 0);
    const b2g1FreeCount = Math.floor(eligibleUnitCents.length / 3);
    let b2g1Cents = eligibleUnitCents.slice(0, b2g1FreeCount).reduce((s, c) => s + c, 0);

    const nonEligibleSubtotalCents = Math.max(0, productSubtotalCents - eligibleSubtotalCents);

    // GLP60: requires >$10,000 of Retatrutide/Tirzepatide; replaces B2G1.
    let glp60Active = false;
    if (glp60Requested) {
      if (eligibleSubtotalCents > GLP60_MIN_SUBTOTAL_CENTS) {
        glp60Active = true;
        b2g1Cents = 0;
      } else {
        console.log("Rejected GLP60: GLP subtotal below $10,000");
        glp60Requested = false;
      }
    }
    // BULK50: requires >$10,000 of non-GLP peptides; stacks with GLP60 only.
    let bulk50Active = false;
    if (bulk50Requested) {
      if (nonEligibleSubtotalCents <= BULK50_MIN_SUBTOTAL_CENTS) {
        console.log("Rejected BULK50: non-GLP subtotal below $10,000");
        bulk50Requested = false;
      } else if (!glp60Active && b2g1Cents > 0) {
        console.log("Rejected BULK50: B2G1 active and not stackable");
        bulk50Requested = false;
      } else {
        bulk50Active = true;
      }
    }
    const stackActive = glp60Active || bulk50Active;
    if (stackActive) {
      const activeCodes = [
        ...(glp60Active ? [GLP60_CODE] : []),
        ...(bulk50Active ? [BULK50_CODE] : []),
      ];
      validatedPromoCode = activeCodes.join("+");
      discountPercent = 0; // computed per-bucket below
    }
    const subtotalAfterB2G1Cents = Math.max(0, productSubtotalCents - b2g1Cents);

    // Minimum order requirement check
    if (validatedPromoCode && MIN_ORDER_CODES[validatedPromoCode]) {
      if (productSubtotalCents < MIN_ORDER_CODES[validatedPromoCode] * 100) {
        console.log(`Rejected ${validatedPromoCode}: subtotal below minimum $${MIN_ORDER_CODES[validatedPromoCode]}`);
        discountPercent = 0;
        validatedPromoCode = null;
      }
    }

    // ===== Compute promo / bulk discounts BEFORE shipping & tax =====
    // Only ONE additional discount allowed on top of B2G1 — pick the largest of promo / bulk.
    const candidates: { label: string; cents: number }[] = [];

    if (stackActive) {
      const stackCents =
        (glp60Active ? Math.round((eligibleSubtotalCents * 60) / 100) : 0) +
        (bulk50Active ? Math.round((nonEligibleSubtotalCents * 50) / 100) : 0);
      if (stackCents > 0) candidates.push({ label: validatedPromoCode!, cents: stackCents });
    } else if (discountPercent > 0 && validatedPromoCode) {
      const productFilter = PRODUCT_SPECIFIC_CODES[validatedPromoCode];
      let discountBase = subtotalAfterB2G1Cents;
      if (HGH_EXCLUDED_CODES.has(validatedPromoCode)) {
        // 20% codes skip HGH: discount the non-HGH items only.
        discountBase = (items as CartItem[]).reduce((sum, item) => {
          const p = productById.get(item.id);
          return p && !isHghItemName(p.name) ? sum + p.priceCents * item.quantity : sum;
        }, 0);
      } else if (productFilter) {
        discountBase = (items as CartItem[]).reduce((sum, item) => {
          const p = productById.get(item.id);
          if (p && p.name.toLowerCase().includes(productFilter.toLowerCase())) {
            return sum + p.priceCents * item.quantity;
          }
          return sum;
        }, 0);
      }
      const promoCents = Math.round((discountBase * discountPercent) / 100);
      if (promoCents > 0) {
        candidates.push({ label: `${validatedPromoCode} (${discountPercent}%)`, cents: promoCents });
      }
    }

    // Bulk discount removed — only promo codes apply.

    if (b2g1Cents > 0) {
      // Clear promo/bulk candidates when B2G1 is active.
      candidates.length = 0;
    }
    const best = candidates.reduce<{ label: string; cents: number } | null>(
      (max, c) => (!max || c.cents > max.cents ? c : max),
      null
    );

    const totalDiscountCents = b2g1Cents + (best?.cents ?? 0);
    const discountedSubtotalCents = Math.max(0, subtotalAfterB2G1Cents - (best?.cents ?? 0));

    // Shipping is computed server-side from the validated method.
    // Standard: free if subtotal ≥ $300, else $9.99.
    // Express: $14.99 if subtotal ≥ $300, else $24.99.
    const freeShippingThresholdCents = 30000;
    let shippingCents: number;
    if (shippingMethod === "express") {
      shippingCents = discountedSubtotalCents >= freeShippingThresholdCents ? 1499 : 2499;
    } else {
      shippingCents = discountedSubtotalCents >= freeShippingThresholdCents ? 0 : 999;
    }

    // Tax applies to the discounted subtotal only — shipping is not taxed.
    const taxCents = Math.round(discountedSubtotalCents * 0.08625);

    if (dryRun) {
      return new Response(
        JSON.stringify({
          dryRun: true,
          promoCode: validatedPromoCode,
          discountPercent,
          subtotalCents: productSubtotalCents,
          b2g1Cents,
          appliedDiscountLabel: best?.label ?? null,
          appliedDiscountCents: best?.cents ?? 0,
          totalDiscountCents,
          discountedSubtotalCents,
          shippingCents,
          taxCents,
          totalCents: discountedSubtotalCents + shippingCents + taxCents,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    }

    if (shippingCents > 0) {
      lineItems.push({
        price_data: {
          currency: "usd",
          product_data: { name: "Shipping" },
          unit_amount: shippingCents,
        },
        quantity: 1,
      });
    }
    if (taxCents > 0) {
      lineItems.push({
        price_data: {
          currency: "usd",
          product_data: { name: "Tax" },
          unit_amount: taxCents,
        },
        quantity: 1,
      });
    }

    // (B2G1 is combined with promo/bulk into a single Stripe coupon below — Stripe allows only one coupon per session.)

    const baseUrl = origin && ALLOWED_ORIGINS.has(origin) ? origin : DEFAULT_ORIGIN;
    
    // Create session options
    const sessionOptions: Stripe.Checkout.SessionCreateParams = {
      line_items: lineItems,
      mode: "payment",
      success_url: `${baseUrl}/checkout?success=true`,
      cancel_url: `${baseUrl}/checkout?canceled=true`,
      billing_address_collection: "required",
      shipping_address_collection: { allowed_countries: ["US", "CA", "GB", "AU"] },
    };

    if (email && typeof email === 'string') {
      sessionOptions.customer_email = email;
    }

    // Log every checkout email (best-effort, never blocks payment)
    if (email && typeof email === 'string') {
      try {
        await admin.from("checkout_emails").insert({
            email: email.trim().toLowerCase(),
            source: "stripe_checkout",
          });
      } catch (logErr) {
        console.error("checkout_emails insert failed:", logErr);
      }
    }

    // Apply the precomputed discount as a single Stripe coupon (Stripe allows
    // one coupon per session). The discount was computed above BEFORE shipping
    // and tax, so applying it as a flat amount_off here yields the same total.
    if (totalDiscountCents > 0) {
      const labelParts: string[] = [];
      if (b2g1Cents > 0) labelParts.push("Buy 2 Get 1 Free");
      if (best && best.cents > 0) labelParts.push(best.label);
      const coupon = await stripe.coupons.create({
        amount_off: totalDiscountCents,
        currency: "usd",
        duration: "once",
        name: labelParts.join(" + ").slice(0, 40),
      });
      sessionOptions.discounts = [{ coupon: coupon.id }];
    }

    const session = await stripe.checkout.sessions.create(sessionOptions);

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    console.error("Payment error:", error);
    return new Response(
      JSON.stringify({ 
        error: "Payment processing failed. Please try again.",
        code: "PAYMENT_ERROR"
      }), 
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
