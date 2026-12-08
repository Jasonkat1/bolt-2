import React, { createContext, useContext, useState, ReactNode } from "react";
import { 
  PromoCode, 
  VALID_PROMO_CODES, 
  FIRST_ORDER_ONLY_CODES, 
  GLP60_CODE, 
  GLP60_MIN_SUBTOTAL, 
  BULK50_CODE, 
  BULK50_MIN_SUBTOTAL, 
  STACKABLE_CODES, 
  PRODUCT_SPECIFIC_CODES,
  HGH_EXCLUDED_CODES,
  isHghItemName
} from "@/data/promoCodes";

import { toDlItem, trackAddToCart, trackRemoveFromCart } from "@/lib/dataLayer";

const loadSupabase = () => import("@/integrations/supabase/client").then((m) => m.supabase);

export interface Product {
  id: number;
  name: string;
  category: string;
  price: string;
  purity: string;
  rating: number;
  description: string;
  color: string;
  molecularFormula?: string;
  molecularWeight?: string;
  sequence?: string;
  form?: string;
  storage?: string;
  researchFocus?: string[];
}

export interface CartItem extends Product {
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  totalItems: number;
  totalPrice: number;
  appliedPromo: PromoCode | null;
  appliedPromos: PromoCode[];
  promoCodeString: string | null;
  canStackMorePromos: boolean;
  applyPromoCode: (code: string) => Promise<{ success: boolean; message: string }>;
  removePromoCode: (code?: string) => void;
  discountAmount: number;
  finalPrice: number;
  bulkDiscount: number;
  hasBulkDiscount: boolean;
  b2g1Discount: number;
  b2g1FreeCount: number;
  glp60Discount: number;
  hasGlp60: boolean;
  bulk50Discount: number;
  hasBulk50: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);
const CART_STORAGE_KEY = "afl:cart:v1";

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [cartLoaded, setCartLoaded] = useState(false);

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed.filter(i => i && typeof i.id === "number" && typeof i.name === "string" && typeof i.price === "string" && typeof i.quantity === "number" && i.quantity > 0));
        }
      }
    } catch {}
    setCartLoaded(true);
  }, []);

  React.useEffect(() => {
    if (!cartLoaded) return;
    try { window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items)); } catch {}
  }, [items, cartLoaded]);

  // Save a snapshot of the cart (debounced) so unfinished carts can be reported.
  const skipFirstSnapshot = React.useRef(true);
  React.useEffect(() => {
    if (!cartLoaded) return;
    if (skipFirstSnapshot.current) { skipFirstSnapshot.current = false; return; }
    const t = window.setTimeout(() => {
      import("@/lib/cartTracking").then(m => m.trackCart(items)).catch(() => {});
    }, 1500);
    return () => window.clearTimeout(t);
  }, [items, cartLoaded]);

  const [isOpen, setIsOpen] = useState(false);
  const [appliedPromos, setAppliedPromos] = useState<PromoCode[]>([]);
  const appliedPromo = appliedPromos[0] ?? null;

  const addItem = (product: Product, quantity = 1) => {
    const qty = Math.max(1, Math.floor(quantity));
    setItems(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) return prev.map(i => i.id === product.id ? { ...i, quantity: i.quantity + qty } : i);
      return [...prev, { ...product, quantity: qty }];
    });
    trackAddToCart(toDlItem({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: qty,
      category: product.category,
    }));
  };

  const removeItem = (productId: number) => {
    const existing = items.find(i => i.id === productId);
    if (existing) {
      trackRemoveFromCart(toDlItem({
        id: existing.id,
        name: existing.name,
        price: existing.price,
        quantity: existing.quantity,
        category: existing.category,
      }));
    }
    setItems(prev => prev.filter(i => i.id !== productId));
  };
  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) { removeItem(productId); return; }
    setItems(prev => prev.map(i => i.id === productId ? { ...i, quantity } : i));
  };
  const clearCart = () => { setItems([]); setAppliedPromos([]); };
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + parseFloat(item.price.replace("$", "")) * item.quantity, 0);
  
  const B2G1_ELIGIBLE_IDS = new Set<number>([]);
  const eligibleUnits: number[] = [];
  for (const item of items) {
    if (!B2G1_ELIGIBLE_IDS.has(item.id)) continue;
    const unit = parseFloat(item.price.replace("$", ""));
    for (let i = 0; i < item.quantity; i++) eligibleUnits.push(unit);
  }
  eligibleUnits.sort((a, b) => a - b);
  const glpSubtotal = eligibleUnits.reduce((s, u) => s + u, 0);
  const nonGlpSubtotal = Math.max(0, totalPrice - glpSubtotal);
  const rawB2g1FreeCount = Math.floor(eligibleUnits.length / 3);
  const rawB2g1Discount = eligibleUnits.slice(0, rawB2g1FreeCount).reduce((s, u) => s + u, 0);
  const hasCode = (code: string) => appliedPromos.some(p => p.code === code);
  const glp60Active = hasCode(GLP60_CODE.code) && glpSubtotal > GLP60_MIN_SUBTOTAL;
  const bulk50Active = hasCode(BULK50_CODE.code) && nonGlpSubtotal > BULK50_MIN_SUBTOTAL;
  const b2g1FreeCount = glp60Active ? 0 : rawB2g1FreeCount;
  const b2g1Discount = glp60Active ? 0 : rawB2g1Discount;
  const subtotalAfterB2G1 = Math.max(0, totalPrice - b2g1Discount);

  const applyPromoCode = async (code: string): Promise<{ success: boolean; message: string }> => {
    const upperCode = code.toUpperCase().trim();
    const promo = upperCode === GLP60_CODE.code ? GLP60_CODE : upperCode === BULK50_CODE.code ? BULK50_CODE : VALID_PROMO_CODES.find(p => p.code === upperCode);
    if (!promo) return { success: false, message: "Invalid promo code" };
    if (hasCode(promo.code)) return { success: false, message: "This code is already applied" };
    if (appliedPromos.length > 0) return { success: false, message: "Only one promo code allowed per order. Remove the current code first." };
    if (FIRST_ORDER_ONLY_CODES.has(promo.code)) {
      try {
        const supabase = await loadSupabase();
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: prior } = await supabase.from("orders").select("id").eq("user_id", user.id).not("status", "in", "(pending,cancelled)").is("deleted_at", null).limit(1);
          if (prior && prior.length > 0) return { success: false, message: `${promo.code} is for first-time buyers only. Your account already has a prior order.` };
        }
      } catch {}
    }
    if (STACKABLE_CODES.has(promo.code)) {
      if (promo.code === GLP60_CODE.code && glpSubtotal <= GLP60_MIN_SUBTOTAL) return { success: false, message: `GLP60 requires over $${GLP60_MIN_SUBTOTAL.toLocaleString()} of Retatrutide or Tirzepatide.` };
      if (promo.code === BULK50_CODE.code && nonGlpSubtotal <= BULK50_MIN_SUBTOTAL) return { success: false, message: `BULK50 requires over $${BULK50_MIN_SUBTOTAL.toLocaleString()} of peptides excluding Retatrutide and Tirzepatide.` };
      if (promo.code === BULK50_CODE.code && !hasCode(GLP60_CODE.code) && rawB2g1Discount > 0) return { success: false, message: "Buy 2 Get 1 Free is active on Retatrutide/Tirzepatide and can't be combined with promo codes." };
      if (appliedPromos.some(p => !STACKABLE_CODES.has(p.code))) return { success: false, message: "This code can't be combined with the promo code already applied. Remove it first." };
      setAppliedPromos(prev => [...prev, promo]);
      return { success: true, message: `${promo.description} applied!` };
    }
    if (rawB2g1Discount > 0) return { success: false, message: "Buy 2 Get 1 Free is active on Retatrutide/Tirzepatide and can't be combined with promo codes." };
    if (promo.minOrder && totalPrice < promo.minOrder) return { success: false, message: `Minimum order of $${promo.minOrder} required for ${promo.code}` };
    if (appliedPromos.length > 0) return { success: false, message: "Only one promo code allowed per order. Remove the current code first." };
    setAppliedPromos([promo]);
    return { success: true, message: `${promo.description} applied!` };
  };

  const removePromoCode = (code?: string) => setAppliedPromos(prev => (code ? prev.filter(p => p.code !== code) : []));
  const glp60Amount = glp60Active ? (glpSubtotal * GLP60_CODE.discount) / 100 : 0;
  const bulk50Amount = bulk50Active ? (nonGlpSubtotal * BULK50_CODE.discount) / 100 : 0;
  const promoDiscount = glp60Active || bulk50Active ? glp60Amount + bulk50Amount : appliedPromo ? (() => {
    const filter = PRODUCT_SPECIFIC_CODES[appliedPromo.code];
    if (HGH_EXCLUDED_CODES.has(appliedPromo.code)) {
      // 20% codes skip HGH: discount the non-HGH items only, HGH stays full price.
      const nonHghSubtotal = items.reduce((s, i) => isHghItemName(i.name) ? s : s + parseFloat(i.price.replace("$", "")) * i.quantity, 0);
      return (Math.min(nonHghSubtotal, subtotalAfterB2G1) * appliedPromo.discount) / 100;
    }
    if (filter) {
      const matching = items.reduce((s, i) => i.name.toLowerCase().includes(filter.toLowerCase()) ? s + parseFloat(i.price.replace("$", "")) * i.quantity : s, 0);
      return (matching * appliedPromo.discount) / 100;
    }
    return (subtotalAfterB2G1 * appliedPromo.discount) / 100;
  })() : 0;
  // Bulk discount removed — only promo codes apply.
  const potentialBulkDiscount = 0;
  const usePromo = b2g1Discount === 0 && promoDiscount > 0;
  const useBulk = false;
  const discountAmount = usePromo ? promoDiscount : 0;
  const bulkDiscount = 0;
  const hasBulkDiscount = bulkDiscount > 0;
  const finalPrice = Math.max(0, totalPrice - b2g1Discount - discountAmount - bulkDiscount);

  return (
    <CartContext.Provider value={{
      items, addItem, removeItem, updateQuantity, clearCart, isOpen, setIsOpen, totalItems, totalPrice,
      appliedPromo, appliedPromos, promoCodeString: appliedPromos.length ? appliedPromos.map(p => p.code).join("+") : null,
      canStackMorePromos: appliedPromos.length === 1 && STACKABLE_CODES.has(appliedPromos[0].code),
      applyPromoCode, removePromoCode, discountAmount, finalPrice, bulkDiscount, hasBulkDiscount, b2g1Discount, b2g1FreeCount,
      glp60Discount: usePromo ? glp60Amount : 0, hasGlp60: glp60Active, bulk50Discount: usePromo ? bulk50Amount : 0, hasBulk50: bulk50Active
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
};
