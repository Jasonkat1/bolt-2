// GTM / server-side (Stape) dataLayer helpers.
//
// All ecommerce events use the GA4 structure with the `_stape` suffix required
// by the configured server-side GTM container, plus a unique `event_id` for
// Meta browser/server deduplication.

import { TRACKING_ENABLED } from "./trackingConfig";

type Json = Record<string, unknown>;

export interface DlItem {
  item_id: string;
  item_name: string;
  price: number;
  quantity?: number;
  item_brand?: string;
  item_category?: string;
}

const BRAND = "Amino Fuel Labs";

const getDataLayer = (): Json[] | null => {
  if (!TRACKING_ENABLED) return null;
  if (typeof window === "undefined") return null;
  const w = window as unknown as { dataLayer?: Json[] };
  w.dataLayer = w.dataLayer || [];
  return w.dataLayer;
};

export const newEventId = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;

export const parsePrice = (price: string | number | undefined): number => {
  if (typeof price === "number") return price;
  if (!price) return 0;
  const n = parseFloat(String(price).replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};

export const toDlItem = (input: {
  id: number | string;
  name: string;
  price: string | number;
  quantity?: number;
  category?: string;
}): DlItem => ({
  item_id: String(input.id),
  item_name: input.name,
  price: parsePrice(input.price),
  quantity: input.quantity ?? 1,
  item_brand: BRAND,
  ...(input.category ? { item_category: input.category } : {}),
});

export const itemsValue = (items: DlItem[]) =>
  Math.round(items.reduce((sum, i) => sum + i.price * (i.quantity ?? 1), 0) * 100) / 100;

/** Push a `*_stape` ecommerce event with a unique event_id. */
export const pushEcommerce = (
  event: string,
  ecommerce: Json,
  extra?: Json,
) => {
  const dl = getDataLayer();
  if (!dl) return;
  try {
    // Reset previous ecommerce object per GA4 best practice.
    dl.push({ ecommerce: null });
    dl.push({
      event,
      event_id: newEventId(event),
      ecommerce: { currency: "USD", ...ecommerce },
      ...(extra ?? {}),
    });
  } catch {
    /* analytics must never break the UI */
  }
};

export const trackViewItem = (item: DlItem) =>
  pushEcommerce("view_item_stape", { value: item.price, items: [item] });

export const trackAddToCart = (item: DlItem) =>
  pushEcommerce("add_to_cart_stape", {
    value: itemsValue([item]),
    items: [item],
  });

export const trackRemoveFromCart = (item: DlItem) =>
  pushEcommerce("remove_from_cart_stape", {
    value: itemsValue([item]),
    items: [item],
  });

export const trackViewCart = (items: DlItem[]) =>
  pushEcommerce("view_cart_stape", { value: itemsValue(items), items });

export const trackBeginCheckout = (items: DlItem[], value?: number) =>
  pushEcommerce("begin_checkout_stape", {
    value: value ?? itemsValue(items),
    items,
  });

export const trackAddShippingInfo = (
  items: DlItem[],
  value: number,
  shippingTier: string,
) =>
  pushEcommerce("add_shipping_info_stape", {
    value,
    shipping_tier: shippingTier,
    items,
  });

export const trackAddPaymentInfo = (
  items: DlItem[],
  value: number,
  paymentType: string,
) =>
  pushEcommerce("add_payment_info_stape", {
    value,
    payment_type: paymentType,
    items,
  });

export interface PurchaseUserData {
  phone?: string;
  address?: {
    first_name?: string;
    last_name?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    country?: string;
  };
}

export const trackPurchase = (args: {
  transactionId: string;
  value: number;
  tax: number;
  shipping: number;
  items: DlItem[];
  coupon?: string | null;
  userData?: PurchaseUserData;
}) => {
  const dl = getDataLayer();
  if (!dl) return;
  try {
    dl.push({ ecommerce: null });
    dl.push({
      event: "purchase_stape",
      event_id: `${args.transactionId}_purchase`,
      ecommerce: {
        transaction_id: args.transactionId,
        currency: "USD",
        value: args.value,
        tax: args.tax,
        shipping: args.shipping,
        ...(args.coupon ? { coupon: args.coupon } : {}),
        items: args.items,
      },
      user_data: args.userData ?? {},
    });
  } catch {
    /* ignore */
  }
};
