const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
import { sendMail } from "../../_shared/mailer.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import {
  ALLOWED_ORIGINS,
  getCorsHeaders,
  isRateLimited,
  getClientIp,
} from "./security.ts";
import {
  normalizeProductName,
  resolveAuthoritativeProduct,
} from "./pricing.ts";

// =====================================================================
// Server-side pricing config — these values are the single source of truth.
// The client may suggest values but the server always recomputes from this.
// =====================================================================
const VALID_PROMO_CODES: Record<string, number> = {
  PEPTIDE10: 10,
  RESEARCH20: 20,
  NEWCUSTOMER: 15,
  FRIEND10: 10,
  FUEL10: 10,
  HEALTH10: 10,
  HEALTH15: 15,
  FIRST20: 20,
  ASH10: 10,
  GRANT10: 10,
  ALISHA10: 10,
  JK35: 35,
  JK30: 30,
  JK20: 20,
  AK20: 20,
  KK20: 20,
  MARG10: 10,
  FIT15: 15,
  MD15: 15,
  JMK15: 15,
  JMK20: 20,
  "20OFF": 20, "30OFF": 30,
  
  // 60% off Retatrutide/Tirzepatide when their subtotal is above $10,000
  GLP60: 60,
};

const GLP60_CODE = "GLP60";
const GLP60_MIN_SUBTOTAL = 10000;
// BULK50: 50% off non-Retatrutide/Tirzepatide peptides above $10,000; stacks with GLP60 only.
const BULK50_CODE = "BULK50";
const BULK50_MIN_SUBTOTAL = 10000;
const STACKABLE_CODES = new Set([GLP60_CODE, BULK50_CODE]);

// Minimum-order promo codes: rejected if the subtotal is below the threshold.
const MIN_ORDER_CODES: Record<string, number> = {
  JMK20: 600,
};
const TAX_RATE = 0.08625;
const FREE_SHIPPING_THRESHOLD = 300;
const STANDARD_SHIPPING = 9.99;
const EXPRESS_SHIPPING_OVER_THRESHOLD = 14.99;
const EXPRESS_SHIPPING_UNDER_THRESHOLD = 24.99;
const PRICE_TOLERANCE_CENTS = 5; // allow tiny rounding deltas

let cachedAdminClient: ReturnType<typeof createClient> | null = null;
function getAdminClient() {
  if (cachedAdminClient) return cachedAdminClient;
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) return null;
  cachedAdminClient = createClient(url, key);
  return cachedAdminClient;
}

type AuthoritativeProduct = {
  id: number;
  name: string;
  price: number;
};


async function fetchAuthoritativeProducts(ids: number[], names: string[]): Promise<{
  byId: Map<number, AuthoritativeProduct>;
  byName: Map<string, AuthoritativeProduct>;
}> {
  const byId = new Map<number, AuthoritativeProduct>();
  const byName = new Map<string, AuthoritativeProduct>();
  const admin = getAdminClient();
  if (!admin || (ids.length === 0 && names.length === 0)) return { byId, byName };

  const { data, error } = await admin
    .from("products")
    .select("id, name, price");
  if (error || !data) return { byId, byName };

  for (const row of data as Array<{ id: number; name: string; price: number | string }>) {
    const product = { id: row.id, name: row.name, price: Number(row.price) };
    byId.set(product.id, product);
    byName.set(normalizeProductName(product.name), product);
  }
  return { byId, byName };
}

async function logCheckoutEmail(email: string, source: string): Promise<void> {
  if (!email) return;
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) return;
    const admin = createClient(supabaseUrl, serviceKey);
    await admin.from("checkout_emails").insert({
      email: email.trim().toLowerCase(),
      source,
    });
  } catch (err) {
    console.error("checkout_emails insert failed:", err);
  }
}

interface CheckoutCustomerLog {
  email: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  address_line1?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  order_number?: string;
  item_count?: number;
  order_total?: number;
  source?: string;
}

async function logCheckoutCustomer(data: CheckoutCustomerLog): Promise<void> {
  if (!data.email) return;
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) return;
    const admin = createClient(supabaseUrl, serviceKey);
    await admin.from("checkout_customers").insert({
      ...data,
      email: data.email.trim().toLowerCase(),
      source: data.source ?? "manual_checkout",
    });
  } catch (err) {
    console.error("checkout_customers insert failed:", err);
  }
}

// First-order-only promo codes: valid only when the email has no prior orders
const FIRST_ORDER_ONLY_CODES = new Set(["FIRST20"]);
// Owner rule (Nov 14 2026): all 20% codes skip HGH; other items stay eligible.
const HGH_EXCLUDED_CODES = new Set(["RESEARCH20", "FIRST20", "JK20", "AK20", "KK20", "20OFF", "JMK20", "30OFF"]);
const isHghItemName = (name: string) => /\bhgh\b/i.test(name);

async function hasPriorOrder(email: string): Promise<boolean> {
  if (!email) return false;
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) return false;
    const admin = createClient(supabaseUrl, serviceKey);
    const { data, error } = await admin
      // Only verified account orders count. Guest checkout logs carry a
      // caller-supplied email, so they must never block someone's discount.
      .from("profiles")
      .select("user_id")
      .eq("email", email.trim().toLowerCase())
      .limit(20);
    const ids = Array.isArray(data) ? data.map((r: { user_id: string }) => r.user_id) : [];
    if (ids.length === 0) return false;
    const { data: orders } = await admin
      .from("orders")
      .select("id")
      .in("user_id", ids)
      .not("status", "in", "(pending,cancelled)")
      .is("deleted_at", null)
      .limit(1);
    if (error) {
      console.error("hasPriorOrder query failed:", error);
      return false;
    }
    return Array.isArray(orders) && orders.length > 0;
  } catch (err) {
    console.error("hasPriorOrder error:", err);
    return false;
  }
}


// Fast email sending helper (routes through the single shared mailer)
async function sendEmail(
  to: string[],
  subject: string,
  html: string,
  template: string,
  idempotencyKey?: string,
): Promise<boolean> {
  const result = await sendMail({ to, subject, html, template, idempotencyKey });
  return result.ok;
}

// HTML escape function to prevent XSS/injection in emails
function escapeHtml(unsafe: string | number | undefined | null): string {
  if (unsafe === undefined || unsafe === null) {
    return '';
  }
  const str = String(unsafe);
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Input validation with length limits
function validateString(value: unknown, maxLength: number = 500): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.slice(0, maxLength).trim();
}

function validateNumber(value: unknown): number {
  const num = Number(value);
  if (isNaN(num) || !isFinite(num)) {
    return 0;
  }
  return num;
}

interface CartItem {
  id: number;
  name: string;
  price: string | number;
  quantity: number;
  size?: string;
}

interface ShippingInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
}

interface OrderEmailRequest {
  items: CartItem[];
  shipping: ShippingInfo;
  subtotal: number;
  discount: number;
  shippingCost: number;
  tax: number;
  total: number;
  promoCode?: string;
  orderNumber?: string;
  bulkDiscount?: number;
  shippingMethod?: string;
}

// Generate order reference if not provided
function generateOrderReference(): string {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `AF-${dateStr}-${random}`;
}

export async function handleOrderEmail(req: Request): Promise<Response> {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Reject requests not coming from an allowed origin to block external abuse
  if (!origin || !ALLOWED_ORIGINS.has(origin)) {
    return new Response(
      JSON.stringify({ error: "Forbidden" }),
      { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }

  // Per-IP rate limit to prevent inbox/Resend abuse
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return new Response(
      JSON.stringify({ error: "Too many requests" }),
      { status: 429, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }

  if (!RESEND_API_KEY) {
    return new Response(
      JSON.stringify({ error: "Email service not configured" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }

  try {
    const orderData: OrderEmailRequest = await req.json();
    const { items, shipping, total: clientTotal, promoCode, orderNumber, shippingMethod } = orderData;

    // Only accept order numbers in the store's own format (letters, digits, dashes);
    // anything else is replaced so caller input can never become email markup.
    const orderRef =
      typeof orderNumber === "string" && /^[A-Za-z0-9-]{1,40}$/.test(orderNumber)
        ? orderNumber
        : generateOrderReference();
    console.log("Processing order:", orderRef);

    // Validate and sanitize all inputs
    const rawEmail = validateString(shipping?.email, 255);
    // Best-effort: log every checkout email
    await logCheckoutEmail(rawEmail, "manual_checkout");
    const safeShipping = {
      firstName: escapeHtml(validateString(shipping?.firstName, 100)),
      lastName: escapeHtml(validateString(shipping?.lastName, 100)),
      email: escapeHtml(rawEmail),
      emailRaw: rawEmail,
      phone: escapeHtml(validateString(shipping?.phone, 50)),
      address: escapeHtml(validateString(shipping?.address, 500)),
      city: escapeHtml(validateString(shipping?.city, 100)),
      state: escapeHtml(validateString(shipping?.state, 100)),
      zipCode: escapeHtml(validateString(shipping?.zipCode, 20)),
    };

    const rawPromoCodeInput = validateString(promoCode, 100).toUpperCase();
    const requestedCodes = rawPromoCodeInput.split(/[+,\s]+/).filter(Boolean);
    const stackRequested = requestedCodes.filter((c) => STACKABLE_CODES.has(c));
    const rawPromoCode = stackRequested.length > 0
      ? ""
      : (requestedCodes.find((c) => !STACKABLE_CODES.has(c)) ?? "");
    const rawShippingMethod = validateString(shippingMethod, 50).toLowerCase();
    const isExpress = rawShippingMethod === "express";
    const safeShippingMethod = escapeHtml(isExpress ? "Express" : "Standard");

    // Validate items array
    if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
      return new Response(
        JSON.stringify({ error: "Invalid order items" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // ============================================================
    // SERVER-SIDE PRICE RECALCULATION — never trust client totals
    // ============================================================
    const itemIds = Array.from(
      new Set(
        items
          .map((i) => Number(i?.id))
          .filter((n) => Number.isFinite(n) && n > 0)
      )
    );
    const itemNames = Array.from(
      new Set(items.map((i) => normalizeProductName(validateString(i?.name, 200))).filter(Boolean))
    );
    const productMaps = await fetchAuthoritativeProducts(itemIds, itemNames);

    type PricedItem = {
      id: number;
      name: string;
      size: string;
      quantity: number;
      unitPrice: number;
      lineTotal: number;
      freeQty: number;
      b2g1LineDiscount: number;
    };
    const pricedItems: PricedItem[] = [];
    let totalItems = 0;
    let serverSubtotal = 0;
    let b2g1TotalDiscount = 0;
    let b2g1FreeCount = 0;
    for (const item of items) {
      const id = Number(item?.id);
      const quantity = Math.max(0, Math.min(100, Math.floor(validateNumber(item?.quantity))));
      if (!Number.isFinite(id) || id <= 0 || quantity <= 0) continue;
      const rawName = validateString(item?.name, 200);
      const authoritativeProduct = resolveAuthoritativeProduct(
        id,
        rawName,
        productMaps.byId,
        productMaps.byName,
      );
      if (!authoritativeProduct) {
        return new Response(
          JSON.stringify({ error: `Unknown product (id ${id})` }),
          { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }
      const unitPrice = authoritativeProduct.price;
      const lineTotal = unitPrice * quantity;
      const freeQty = 0;
      const b2g1LineDiscount = 0;
      serverSubtotal += lineTotal;
      totalItems += quantity;
      pricedItems.push({
        id: authoritativeProduct.id,
        name: rawName || authoritativeProduct.name,
        size: validateString(item?.size, 50),
        quantity,
        unitPrice,
        lineTotal,
        freeQty,
        b2g1LineDiscount,
      });
    }
    if (pricedItems.length === 0) {
      return new Response(
        JSON.stringify({ error: "No valid items in order" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Buy 2 Get 1 Free offer discontinued — no products are eligible.
    const B2G1_ELIGIBLE_IDS = new Set<number>([]);
    type EligibleUnit = { price: number; itemIdx: number };
    const eligibleUnits: EligibleUnit[] = [];
    pricedItems.forEach((pi, idx) => {
      if (!B2G1_ELIGIBLE_IDS.has(pi.id)) return;
      for (let k = 0; k < pi.quantity; k++) {
        eligibleUnits.push({ price: pi.unitPrice, itemIdx: idx });
      }
    });
    eligibleUnits.sort((a, b) => a.price - b.price);
    const glpSubtotal = +eligibleUnits.reduce((s, u) => s + u.price, 0).toFixed(2);
    const nonGlpSubtotal = +Math.max(0, serverSubtotal - glpSubtotal).toFixed(2);
    // GLP60 replaces B2G1/bulk when Retatrutide/Tirzepatide subtotal exceeds $10,000.
    const glp60Active = stackRequested.includes(GLP60_CODE) && glpSubtotal > GLP60_MIN_SUBTOTAL;
    if (!glp60Active) {
      b2g1FreeCount = Math.floor(eligibleUnits.length / 3);
      for (let k = 0; k < b2g1FreeCount; k++) {
        const u = eligibleUnits[k];
        pricedItems[u.itemIdx].freeQty += 1;
        pricedItems[u.itemIdx].b2g1LineDiscount += u.price;
        b2g1TotalDiscount += u.price;
      }
    }
    b2g1TotalDiscount = +b2g1TotalDiscount.toFixed(2);

    // BULK50 applies to non-GLP peptides only; combines with GLP60 only.
    const bulk50Active =
      stackRequested.includes(BULK50_CODE) &&
      nonGlpSubtotal > BULK50_MIN_SUBTOTAL &&
      (glp60Active || b2g1TotalDiscount === 0);
    const stackActive = glp60Active || bulk50Active;

    // Validate promo code server-side — skipped when B2G1 is active (non-stacking).
    let promoPercent = 0;
    let appliedPromoCode = "";
    if (stackRequested.includes(GLP60_CODE) && !glp60Active) {
      return new Response(
        JSON.stringify({ error: `GLP60 requires over $${GLP60_MIN_SUBTOTAL} of Retatrutide or Tirzepatide` }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } },
      );
    }
    if (stackRequested.includes(BULK50_CODE) && !bulk50Active) {
      return new Response(
        JSON.stringify({ error: `BULK50 requires over $${BULK50_MIN_SUBTOTAL} of peptides excluding Retatrutide and Tirzepatide` }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } },
      );
    }
    if (b2g1TotalDiscount === 0 && rawPromoCode && VALID_PROMO_CODES[rawPromoCode]) {
      // Minimum-order check
      if (MIN_ORDER_CODES[rawPromoCode] && serverSubtotal < MIN_ORDER_CODES[rawPromoCode]) {
        return new Response(
          JSON.stringify({ error: `Minimum order of $${MIN_ORDER_CODES[rawPromoCode]} required for ${rawPromoCode}` }),
          { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } },
        );
      }
      // First-order-only codes (e.g. FIRST20) require no prior order for this email
      if (FIRST_ORDER_ONLY_CODES.has(rawPromoCode)) {
        const prior = await hasPriorOrder(safeShipping.emailRaw);
        if (!prior) {
          promoPercent = VALID_PROMO_CODES[rawPromoCode];
          appliedPromoCode = rawPromoCode;
        } else {
          console.log(`Rejected ${rawPromoCode}: email already has prior order`);
        }
      } else {
        promoPercent = VALID_PROMO_CODES[rawPromoCode];
        appliedPromoCode = rawPromoCode;
      }
    }

    // Apply automatic Buy 2 Get 1 Free first; promo/bulk apply on top of remainder.
    const subtotalAfterB2G1 = Math.max(0, serverSubtotal - b2g1TotalDiscount);

    if (stackActive) {
      appliedPromoCode = [
        ...(glp60Active ? [GLP60_CODE] : []),
        ...(bulk50Active ? [BULK50_CODE] : []),
      ].join("+");
    }

    // Discount candidates (non-stacking — pick the largest), computed on post-B2G1 subtotal
    const promoCents = stackActive
      ? Math.round(
          ((glp60Active ? (glpSubtotal * 60) / 100 : 0) +
            (bulk50Active ? (nonGlpSubtotal * 50) / 100 : 0)) * 100,
        )
      : Math.round(
          ((HGH_EXCLUDED_CODES.has(appliedPromoCode)
            ? Math.max(0, subtotalAfterB2G1 - pricedItems
                .filter((it) => isHghItemName(it.name) || isHghItemName(productMaps.byId.get(it.id)?.name ?? ""))
                .reduce((sum, it) => sum + it.lineTotal, 0))
            : subtotalAfterB2G1) * promoPercent) / 100 * 100,
        );
    // Bulk discount removed — only promo codes apply.
    const bestDiscountDollars = promoCents / 100;

    const safeSubtotal = serverSubtotal;
    const safeB2G1Discount = +b2g1TotalDiscount.toFixed(2);
    const safeDiscount = bestDiscountDollars;
    const safeBulkDiscount = 0;
    const safePromoCode = escapeHtml(appliedPromoCode);

    const discountedSubtotal = Math.max(0, subtotalAfterB2G1 - bestDiscountDollars);

    // Server-computed shipping
    let safeShippingCost: number;
    if (isExpress) {
      safeShippingCost = discountedSubtotal >= FREE_SHIPPING_THRESHOLD
        ? EXPRESS_SHIPPING_OVER_THRESHOLD
        : EXPRESS_SHIPPING_UNDER_THRESHOLD;
    } else {
      safeShippingCost = discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
    }

    const safeTax = +(discountedSubtotal * TAX_RATE).toFixed(2);
    const safeTotal = +(discountedSubtotal + safeShippingCost + safeTax).toFixed(2);

    // Soft sanity check: log if client-supplied total is suspiciously off
    const clientTotalNum = validateNumber(clientTotal);
    if (clientTotalNum > 0 && Math.abs(Math.round(clientTotalNum * 100) - Math.round(safeTotal * 100)) > PRICE_TOLERANCE_CENTS) {
      console.warn(
        `Client total mismatch for ${orderRef}: client=${clientTotalNum} server=${safeTotal}`
      );
    }

    // Log full customer record (best-effort, never blocks the email)
    await logCheckoutCustomer({
      email: rawEmail,
      first_name: validateString(shipping?.firstName, 100),
      last_name: validateString(shipping?.lastName, 100),
      phone: validateString(shipping?.phone, 50),
      address_line1: validateString(shipping?.address, 500),
      city: validateString(shipping?.city, 100),
      state: validateString(shipping?.state, 100),
      zip_code: validateString(shipping?.zipCode, 20),
      order_number: orderRef,
      item_count: totalItems,
      order_total: safeTotal,
      source: "manual_checkout",
    });

    // Build detailed order items HTML for admin (uses server-authoritative prices)
    const adminItemsHtml = pricedItems.map(item => {
      const safeName = escapeHtml(item.name);
      const safeSize = item.size ? escapeHtml(item.size) : '';
      const safeQuantity = item.quantity;
      const priceValue = item.unitPrice;
      const lineTotal = item.lineTotal;
      return `
      <tr>
        <td style="padding: 14px; border-bottom: 1px solid #e2e8f0;">
          <strong>${safeName}</strong>${safeSize ? `<br><span style="color: #666; font-size: 12px;">Size: ${safeSize}</span>` : ''}
        </td>
        <td style="padding: 14px; border-bottom: 1px solid #e2e8f0; text-align: center; font-weight: 600;">
          ${safeQuantity}
        </td>
        <td style="padding: 14px; border-bottom: 1px solid #e2e8f0; text-align: right;">
          $${priceValue.toFixed(2)}
        </td>
        <td style="padding: 14px; border-bottom: 1px solid #e2e8f0; text-align: right; font-weight: 600;">
          $${lineTotal.toFixed(2)}
        </td>
      </tr>
    `;
    }).join('');

    // Build simple order items HTML for customer
    const customerItemsHtml = pricedItems.map(item => {
      const safeName = escapeHtml(item.name);
      const safeSize = item.size ? escapeHtml(item.size) : '';
      const safeQuantity = item.quantity;
      const priceValue = item.unitPrice;
      return `
      <tr>
        <td style="padding: 12px; border-bottom: 1px solid #eee;">
          ${safeName}${safeSize ? ` (${safeSize})` : ''}
        </td>
        <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center;">
          ${safeQuantity}
        </td>
        <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">
          $${priceValue.toFixed(2)}
        </td>
      </tr>
    `;
    }).join('');

    // Calculate total discounts (B2G1 + best of promo/bulk)
    const totalDiscounts = safeDiscount + safeBulkDiscount + safeB2G1Discount;

    // Detailed admin email HTML - Mobile responsive
    const adminEmailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Order Received - ${orderRef}</title>
        <style>
          @media only screen and (max-width: 600px) {
            .email-container { width: 100% !important; padding: 10px !important; }
            .email-content { padding: 15px !important; }
            .header-section { padding: 20px 15px !important; }
            .header-title { font-size: 22px !important; }
            .order-badge { font-size: 14px !important; padding: 8px 16px !important; }
            .summary-banner { padding: 15px !important; }
            .summary-total { font-size: 28px !important; }
            .section-title { font-size: 16px !important; }
            .info-table td { display: block !important; width: 100% !important; padding: 8px 10px !important; }
            .info-table tr { border-bottom: 1px solid #eee; }
            .order-table { font-size: 13px !important; }
            .order-table th, .order-table td { padding: 8px 6px !important; }
            .payment-summary { padding: 15px !important; }
            .payment-row td { font-size: 13px !important; padding: 6px 0 !important; }
            .grand-total { font-size: 18px !important; }
            .timestamp-box, .action-box { padding: 15px !important; font-size: 13px !important; }
          }
        </style>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f0f0f0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f0f0f0;">
          <tr>
            <td align="center" style="padding: 20px 10px;">
              <table role="presentation" class="email-container" width="100%" cellpadding="0" cellspacing="0" style="max-width: 700px; margin: 0 auto;">
                <!-- Header -->
                <tr>
                  <td class="header-section" style="background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
                    <h1 class="header-title" style="color: #10b981; margin: 0; font-size: 28px;">🧪 New Order Received!</h1>
                    <p style="color: #a0aec0; margin-top: 10px; font-size: 14px;">Amino Fuel Labs</p>
                    <div class="order-badge" style="background: rgba(16, 185, 129, 0.2); padding: 12px 24px; border-radius: 8px; display: inline-block; margin-top: 15px; border: 1px solid rgba(16, 185, 129, 0.3);">
                      <span style="color: #10b981; font-size: 18px; font-weight: bold;">Order #${orderRef}</span>
                    </div>
                  </td>
                </tr>
                
                <!-- Content -->
                <tr>
                  <td class="email-content" style="background: #ffffff; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    <!-- Order Summary Banner -->
                    <div class="summary-banner" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 25px; border-radius: 10px; margin-bottom: 25px; text-align: center;">
                      <div class="summary-total" style="font-size: 36px; font-weight: bold;">$${safeTotal.toFixed(2)}</div>
                      <div style="font-size: 14px; opacity: 0.9; margin-top: 5px;">${totalItems} item${totalItems !== 1 ? 's' : ''} • ${safeShippingMethod} Shipping</div>
                    </div>

                    <!-- Customer Information -->
                    <h2 class="section-title" style="color: #1a1a2e; border-bottom: 3px solid #10b981; padding-bottom: 10px; margin-top: 0; font-size: 18px;">📦 Customer Information</h2>
                    <table class="info-table" role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 25px; background: #f8f9fa; border-radius: 8px;">
                      <tr>
                        <td style="padding: 10px 15px; width: 100px; vertical-align: top;"><strong>👤 Name:</strong></td>
                        <td style="padding: 10px 15px;">${safeShipping.firstName} ${safeShipping.lastName}</td>
                      </tr>
                      <tr>
                        <td style="padding: 10px 15px; vertical-align: top;"><strong>📧 Email:</strong></td>
                        <td style="padding: 10px 15px;"><a href="mailto:${safeShipping.emailRaw}" style="color: #10b981; word-break: break-all;">${safeShipping.email}</a></td>
                      </tr>
                      <tr>
                        <td style="padding: 10px 15px; vertical-align: top;"><strong>📱 Phone:</strong></td>
                        <td style="padding: 10px 15px;"><a href="tel:${safeShipping.phone}" style="color: #10b981;">${safeShipping.phone}</a></td>
                      </tr>
                      <tr>
                        <td style="padding: 10px 15px; vertical-align: top;"><strong>📍 Ship To:</strong></td>
                        <td style="padding: 10px 15px;">
                          ${safeShipping.address}<br>
                          ${safeShipping.city}, ${safeShipping.state} ${safeShipping.zipCode}
                        </td>
                      </tr>
                    </table>

                    <!-- Shipping Label -->
                    <h2 class="section-title" style="color: #1a1a2e; border-bottom: 3px solid #10b981; padding-bottom: 10px; font-size: 18px;">🏷️ Shipping Label (Copy &amp; Paste)</h2>
                    <p style="margin: 0 0 8px 0; font-size: 12px; color: #555;">Triple-click the box below to select the full address, then copy and paste directly into your shipping label.</p>
                    <pre style="font-family: 'Courier New', Courier, monospace; font-size: 15px; line-height: 1.5; color: #000000; background: #ffffff; border: 1px solid #1a1a2e; border-radius: 8px; padding: 16px; margin: 0 0 25px 0; white-space: pre-wrap; word-wrap: break-word; user-select: all; -webkit-user-select: all;">${safeShipping.firstName} ${safeShipping.lastName}
${safeShipping.address}
${safeShipping.city}, ${safeShipping.state} ${safeShipping.zipCode}${safeShipping.phone ? `\n${safeShipping.phone}` : ''}${safeShipping.email ? `\n${safeShipping.email}` : ''}</pre>

                    <!-- Order Details -->
                    <h2 class="section-title" style="color: #1a1a2e; border-bottom: 3px solid #10b981; padding-bottom: 10px; font-size: 18px;">🛒 Order Details</h2>
                    <table class="order-table" role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; margin-bottom: 20px; border-radius: 8px; overflow: hidden; border: 1px solid #e2e8f0;">
                      <thead>
                        <tr style="background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);">
                          <th style="padding: 14px 10px; text-align: left; color: #10b981; font-size: 13px;">Product</th>
                          <th style="padding: 14px 6px; text-align: center; color: #10b981; font-size: 13px; width: 40px;">Qty</th>
                          <th style="padding: 14px 6px; text-align: right; color: #10b981; font-size: 13px; width: 60px;">Unit</th>
                          <th style="padding: 14px 10px; text-align: right; color: #10b981; font-size: 13px; width: 70px;">Total</th>
                        </tr>
                      </thead>
                      <tbody style="background: #fff;">
                        ${adminItemsHtml}
                      </tbody>
                    </table>

                    <!-- Payment Summary -->
                    <div class="payment-summary" style="background: #f8f9fa; padding: 25px; border-radius: 8px; border: 2px solid #e2e8f0;">
                      <h3 style="margin: 0 0 15px 0; color: #1a1a2e; font-size: 16px;">💰 Payment Summary</h3>
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                        <tr class="payment-row">
                          <td style="padding: 8px 0; font-size: 14px;">Subtotal (${totalItems} items):</td>
                          <td style="text-align: right; font-weight: 500; font-size: 14px;">$${safeSubtotal.toFixed(2)}</td>
                        </tr>
                        ${safeB2G1Discount > 0 ? `
                        <tr class="payment-row" style="color: #10b981;">
                          <td style="padding: 8px 0; font-size: 14px;">🎁 Buy 2 Get 1 Free (${b2g1FreeCount} free):</td>
                          <td style="text-align: right; font-weight: 500; font-size: 14px;">-$${safeB2G1Discount.toFixed(2)}</td>
                        </tr>
                        ` : ''}
                        ${safeDiscount > 0 ? `
                        <tr class="payment-row" style="color: #10b981;">
                          <td style="padding: 8px 0; font-size: 14px;">🎟️ Promo${safePromoCode ? ` (${safePromoCode})` : ''}:</td>
                          <td style="text-align: right; font-weight: 500; font-size: 14px;">-$${safeDiscount.toFixed(2)}</td>
                        </tr>
                        ` : ''}
                        <tr class="payment-row">
                          <td style="padding: 8px 0; font-size: 14px;">🚚 Shipping:</td>
                          <td style="text-align: right; font-weight: 500; font-size: 14px;">${safeShippingCost > 0 ? `$${safeShippingCost.toFixed(2)}` : '<span style="color: #10b981; font-weight: bold;">FREE</span>'}</td>
                        </tr>
                        <tr class="payment-row">
                          <td style="padding: 8px 0; font-size: 14px;">💵 Tax (8%):</td>
                          <td style="text-align: right; font-weight: 500; font-size: 14px;">$${safeTax.toFixed(2)}</td>
                        </tr>
                        <tr class="grand-total" style="font-size: 20px; font-weight: bold; border-top: 3px solid #10b981;">
                          <td style="padding: 15px 0 5px; color: #1a1a2e;">Grand Total:</td>
                          <td style="text-align: right; padding: 15px 0 5px; color: #10b981;">$${safeTotal.toFixed(2)}</td>
                        </tr>
                      </table>
                    </div>

                    <!-- Order Timestamp -->
                    <div class="timestamp-box" style="margin-top: 25px; padding: 20px; background: linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%); border-radius: 8px; text-align: center;">
                      <div style="font-size: 14px; color: #155724;">
                        <strong>📅 Order Placed:</strong><br>
                        ${new Date().toLocaleString('en-US', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          timeZone: 'America/New_York',
                          timeZoneName: 'short'
                        })}
                      </div>
                    </div>

                    <!-- Action Required -->
                    <div class="action-box" style="margin-top: 20px; padding: 20px; background: #fff3cd; border-radius: 8px; border: 2px solid #ffc107;">
                      <strong style="color: #856404; font-size: 15px;">⚡ Action Required</strong>
                      <p style="color: #856404; margin: 8px 0 0 0; font-size: 13px;">Please prepare this order for shipment. Customer is expecting ${safeShippingMethod.toLowerCase()} delivery.</p>
                    </div>
                  </td>
                </tr>
                
                <!-- Footer -->
                <tr>
                  <td style="text-align: center; padding: 20px 10px; color: #666; font-size: 12px;">
                    <p style="margin: 0;">This is an automated order notification from Amino Fuel Labs</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    // Customer receipt email HTML - Mobile responsive
    const customerReceiptHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Order Confirmation - Amino Fuel Labs</title>
        <style>
          @media only screen and (max-width: 600px) {
            .email-container { width: 100% !important; }
            .email-content { padding: 20px 15px !important; }
            .header-section { padding: 25px 15px !important; }
            .header-title { font-size: 22px !important; }
            .order-badge { font-size: 14px !important; padding: 8px 16px !important; }
            .intro-text { font-size: 14px !important; }
            .section-title { font-size: 16px !important; }
            .order-table { font-size: 13px !important; }
            .order-table th, .order-table td { padding: 10px 6px !important; }
            .summary-box { padding: 15px !important; }
            .summary-row td { font-size: 13px !important; padding: 4px 0 !important; }
            .total-row { font-size: 16px !important; }
            .address-box { padding: 12px !important; font-size: 14px !important; }
            .promo-box { padding: 20px 15px !important; }
            .promo-title { font-size: 12px !important; }
            .promo-subtitle { font-size: 16px !important; }
            .promo-code { font-size: 20px !important; padding: 12px 20px !important; }
            .order-info-box { padding: 12px !important; }
            .help-box { padding: 15px !important; }
            .footer-text { font-size: 12px !important; }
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
                    <h1 class="header-title" style="color: #000000; margin: 0; font-size: 24px;">Thank You for Your Order!</h1>
                    <div class="order-badge" style="background: #f3f4f6; padding: 10px 20px; border-radius: 8px; display: inline-block; margin-top: 15px;">
                      <span style="color: #000000; font-size: 14px;">Order #${orderRef}</span>
                    </div>
                  </td>
                </tr>
                
                <!-- Content -->
                <tr>
                  <td class="email-content" style="background: #ffffff; padding: 30px; border-radius: 0 0 10px 10px;">
                    <p class="intro-text" style="font-size: 15px; margin: 0 0 20px 0; color: #000000;">
                      Hi ${safeShipping.firstName},<br><br>
                      <strong>Thank you for shopping with us!</strong> We truly appreciate your business.<br><br>
                    </p>

                    <div style="background: #ffffff; padding: 20px; border-radius: 8px; border: 1px solid #e5e7eb; margin-bottom: 20px; color: #000000; font-size: 16px; line-height: 1.8; text-align: left;">
                       <p style="margin: 0 0 18px 0;">You will receive a follow-up email shortly containing a secure payment link.</p>
                       <p style="margin: 0 0 18px 0;">You may complete your purchase using the link or submit payment via Zelle <a href="mailto:Info@aminofuellabs.com" style="color: #000000; font-weight: bold;">Info@aminofuellabs.com</a></p>
                       <p style="margin: 0 0 18px 0;">Once payment is received, your order will be promptly processed and shipped, and you will receive tracking information.</p>
                       
                       <p style="margin: 0;">Thank you,<br><br>Amino Fuel Labs</p>
                     </div>

                    <h2 class="section-title" style="color: #000000; border-bottom: 2px solid #000000; padding-bottom: 10px; font-size: 18px; margin-top: 25px;">Order Summary</h2>
                    <table class="order-table" role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; margin-bottom: 20px;">
                      <thead>
                        <tr style="background: #f3f4f6;">
                          <th style="padding: 12px 8px; text-align: left; font-size: 13px; color: #000000;">Product</th>
                          <th style="padding: 12px 6px; text-align: center; font-size: 13px; width: 40px; color: #000000;">Qty</th>
                          <th style="padding: 12px 8px; text-align: right; font-size: 13px; width: 70px; color: #000000;">Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${customerItemsHtml}
                      </tbody>
                    </table>

                    <div class="summary-box" style="background: #ffffff; padding: 20px; border-radius: 8px; border: 1px solid #e5e7eb;">
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                        <tr class="summary-row">
                          <td style="padding: 5px 0; font-size: 14px; color: #000000;">Subtotal:</td>
                          <td style="text-align: right; font-size: 14px; color: #000000;">$${safeSubtotal.toFixed(2)}</td>
                        </tr>
                        ${safeB2G1Discount > 0 ? `
                        <tr class="summary-row">
                          <td style="padding: 5px 0; font-size: 14px; color: #000000;">Buy 2 Get 1 Free:</td>
                          <td style="text-align: right; font-size: 14px; color: #000000;">-$${safeB2G1Discount.toFixed(2)}</td>
                        </tr>
                        ` : ''}
                        ${safeDiscount > 0 ? `
                        <tr class="summary-row">
                          <td style="padding: 5px 0; font-size: 14px; color: #000000;">Promo${safePromoCode ? ` (${safePromoCode})` : ''}:</td>
                          <td style="text-align: right; font-size: 14px; color: #000000;">-$${safeDiscount.toFixed(2)}</td>
                        </tr>
                        ` : ''}
                        <tr class="summary-row">
                          <td style="padding: 5px 0; font-size: 14px; color: #000000;">Shipping:</td>
                          <td style="text-align: right; font-size: 14px; color: #000000;">${safeShippingCost > 0 ? `$${safeShippingCost.toFixed(2)}` : 'FREE'}</td>
                        </tr>
                        <tr class="summary-row">
                          <td style="padding: 5px 0; font-size: 14px; color: #000000;">Tax:</td>
                          <td style="text-align: right; font-size: 14px; color: #000000;">$${safeTax.toFixed(2)}</td>
                        </tr>
                        <tr class="total-row" style="font-size: 18px; font-weight: bold; border-top: 2px solid #000000;">
                          <td style="padding: 15px 0 5px; color: #000000;">Total:</td>
                          <td style="text-align: right; padding: 15px 0 5px; color: #000000;">$${safeTotal.toFixed(2)}</td>
                        </tr>
                      </table>
                    </div>

                    <h2 class="section-title" style="color: #000000; border-bottom: 2px solid #000000; padding-bottom: 10px; margin-top: 30px; font-size: 18px;">Shipping Address</h2>
                    <div class="address-box" style="background: #ffffff; padding: 15px; border-radius: 8px; border: 1px solid #e5e7eb; font-size: 15px; color: #000000;">
                      ${safeShipping.firstName} ${safeShipping.lastName}<br>
                      ${safeShipping.address}<br>
                      ${safeShipping.city}, ${safeShipping.state} ${safeShipping.zipCode}
                    </div>

                    <!-- Special Discount Code for Next Purchase -->
                    <div class="promo-box" style="margin-top: 30px; padding: 25px; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; text-align: center;">
                      <p class="promo-title" style="color: #000000; font-size: 13px; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: 1px;">🎁 Special Thank You Gift</p>
                      <p class="promo-subtitle" style="color: #000000; font-size: 17px; font-weight: bold; margin: 0 0 15px 0;">Get 10% OFF Your Next Order!</p>
                      <div class="promo-code" style="background: #000000; padding: 15px 25px; border-radius: 8px; display: inline-block;">
                        <span style="font-size: 22px; font-weight: bold; color: #ffffff; letter-spacing: 3px;">FUEL10</span>
                      </div>
                      <p style="color: #000000; font-size: 12px; margin: 15px 0 0 0;">Use this code at checkout on your next purchase</p>
                    </div>

                    <div class="order-info-box" style="margin-top: 25px; padding: 15px; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; color: #000000; text-align: center;">
                      <strong style="font-size: 14px;">📦 Order #${orderRef}</strong><br>
                      <span style="font-size: 12px;">Placed on ${new Date().toLocaleString('en-US', { 
                        weekday: 'short', 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}</span>
                    </div>

                    <div class="help-box" style="margin-top: 25px; padding: 20px; background: #ffffff; border-radius: 8px; border: 1px solid #e5e7eb; text-align: center;">
                      <p style="margin: 0 0 8px 0; font-size: 15px; font-weight: bold; color: #000000;">Need Help?</p>
                      <p style="margin: 0; color: #000000; font-size: 13px;">
                        Questions about your order?<br>
                        Contact us at <a href="mailto:info@aminofuellabs.com" style="color: #000000; font-weight: bold;">info@aminofuellabs.com</a>
                      </p>
                    </div>

                    <div class="footer-text" style="margin-top: 25px; text-align: center; color: #000000;">
                      <p style="font-size: 13px; margin-bottom: 8px;">Thank you for choosing Amino Fuel Labs!</p>
                      <p style="font-size: 11px; color: #000000; margin: 0;">
                        © ${new Date().getFullYear()} Amino Fuel Labs. All rights reserved.
                      </p>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    // Send emails in parallel for better performance
    const hasValidCustomerEmail = safeShipping.emailRaw && safeShipping.emailRaw.includes('@');
    
    const emailPromises: Promise<boolean>[] = [
      sendEmail(
        ["info@aminofuellabs.com"],
        `🧪 New Order #${orderRef}: ${safeShipping.firstName} ${safeShipping.lastName} - $${safeTotal.toFixed(2)}`,
        adminEmailHtml,
        "order-confirmation-admin",
        `order-admin-${orderRef}`,
      )
    ];

    if (hasValidCustomerEmail) {
      emailPromises.push(
        sendEmail(
          [safeShipping.emailRaw],
          `Order Confirmation #${orderRef} - Amino Fuel Labs`,
          customerReceiptHtml,
          "order-confirmation",
          `order-customer-${orderRef}`,
        )
      );
    }

    const results = await Promise.all(emailPromises);
    const adminSuccess = results[0];
    const customerSuccess = hasValidCustomerEmail ? results[1] : false;
    
    if (!adminSuccess) {
      throw new Error("EMAIL_SERVICE_ERROR");
    }
    // A failed customer email must NOT fail the checkout: the order already
    // exists and staff still got the admin copy. Log loudly and report the
    // partial success so the client can show a normal confirmation.
    if (!customerSuccess && hasValidCustomerEmail) {
      console.error(`CUSTOMER EMAIL FAILED for order ${orderRef} (order was placed; admin copy sent)`);
    }

    console.log("Order emails sent for:", orderRef);

    return new Response(JSON.stringify({ success: true, orderRef, customerEmailSent: customerSuccess }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: unknown) {
    console.error("Error sending order email:", error);
    
    return new Response(
      JSON.stringify({ 
        error: "Failed to send order confirmation email",
        code: "EMAIL_SEND_FAILED"
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
}
