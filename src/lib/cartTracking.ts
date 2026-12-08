import { saveCartSnapshot, markCartConverted } from "./cartTracking.functions";

const KEY = "afl:cart-id";
const TOKEN_KEY = "afl:cart-token";

function getCartToken(): string | null {
  try {
    let t = window.localStorage.getItem(TOKEN_KEY);
    if (!t) { t = crypto.randomUUID() + crypto.randomUUID(); window.localStorage.setItem(TOKEN_KEY, t); }
    return t;
  } catch { return null; }
}

export function getCartId(): string | null {
  try {
    let id = window.localStorage.getItem(KEY);
    if (!id) { id = crypto.randomUUID(); window.localStorage.setItem(KEY, id); }
    return id;
  } catch { return null; }
}

type Item = { id: number; name: string; price: string; quantity: number };

export function trackCart(items: Item[], extra: { email?: string; reachedCheckout?: boolean } = {}) {
  const cartId = getCartId();
  const cartToken = getCartToken();
  if (!cartId || !cartToken) return;
  const email = extra.email && /\S+@\S+\.\S+/.test(extra.email) ? extra.email.trim() : undefined;
  saveCartSnapshot({ data: {
    cartId,
    cartToken,
    items: items.map(i => ({ id: i.id, name: i.name, price: parseFloat(String(i.price).replace("$", "")) || 0, quantity: i.quantity })),
    email,
    reachedCheckout: extra.reachedCheckout,
  } }).catch(() => {});
}

export function completeCart() {
  const cartId = getCartId();
  const cartToken = getCartToken();
  if (!cartId || !cartToken) return;
  markCartConverted({ data: { cartId, cartToken } }).catch(() => {});
  try { window.localStorage.removeItem(KEY); window.localStorage.removeItem(TOKEN_KEY); } catch {}
}
