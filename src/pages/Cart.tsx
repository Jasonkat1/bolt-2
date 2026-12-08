import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft, FlaskConical } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "@/lib/router-compat";
import { useEffect, useRef, useState } from "react";
import { toDlItem, trackViewCart } from "@/lib/dataLayer";
import { getProductImage, loadProductImage } from "@/utils/productImages";
import { PinchZoomImage } from "@/components/PinchZoomImage";
import { SEO } from "@/components/SEO";

import { VariantChips, PRODUCT_VARIANTS } from "@/components/VariantChips";

// Reverse lookup: child variant id -> parent id used as PRODUCT_VARIANTS key
const PARENT_BY_CHILD: Record<number, number> = { 13: 12, 37: 11, 998: 999 };

export const Cart = () => {
  const {
    items,
    updateQuantity,
    removeItem,
    addItem,
    totalPrice,
    totalItems,
    appliedPromo,
    appliedPromos,
    discountAmount,
    finalPrice,
    bulkDiscount,
    hasBulkDiscount,
    b2g1Discount,
    b2g1FreeCount,
  } = useCart();
  const navigate = useNavigate();
  const [imageMap, setImageMap] = useState<Record<number, string>>({});

  // Server-side GTM: view_cart once the cart contents are known.
  const viewCartFired = useRef(false);
  useEffect(() => {
    if (viewCartFired.current || items.length === 0) return;
    viewCartFired.current = true;
    trackViewCart(
      items.map((i) =>
        toDlItem({ id: i.id, name: i.name, price: i.price, quantity: i.quantity, category: i.category }),
      ),
    );
  }, [items]);


  useEffect(() => {
    let cancelled = false;
    items.forEach((item) => {
      if (imageMap[item.id]) return;
      loadProductImage(item.id).then((src) => {
        if (!cancelled) setImageMap((prev) => ({ ...prev, [item.id]: src }));
      });
    });
    return () => {
      cancelled = true;
    };
  }, [items, imageMap]);

  const handleVariantChange = (currentId: number, currentQty: number, newVariant: string) => {
    const parentId = PARENT_BY_CHILD[currentId] ?? currentId;
    const cfg = PRODUCT_VARIANTS[parentId];
    if (!cfg) return;
    const resolved = cfg.resolve(newVariant);
    if (resolved.id === currentId) return;
    const existing = items.find((i) => i.id === resolved.id);
    const source = items.find((i) => i.id === currentId);
    if (!source) return;
    removeItem(currentId);
    if (existing) {
      updateQuantity(resolved.id, existing.quantity + currentQty);
    } else {
      addItem({ ...source, id: resolved.id, name: resolved.name, price: resolved.price });
      if (currentQty > 1) updateQuantity(resolved.id, currentQty);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <SEO
          title="Shopping Cart"
          description="Review your Amino Fuel Labs research peptide cart before checkout."
          canonical="/cart"
          noindex={true}
        />
        <div className="text-center">
          <ShoppingBag className="w-20 h-20 text-muted-foreground mx-auto mb-6" />
          <h1 className="font-display text-4xl text-foreground mb-4">Your cart is empty</h1>
          <p className="text-muted-foreground mb-8">Add some products to get started</p>
          <Button onClick={() => navigate("/")} variant="hero" size="lg">
            Continue Shopping
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black overflow-x-hidden">
      <SEO
        title="Shopping Cart"
        description="Review your Amino Fuel Labs research peptide cart before checkout."
        canonical="/cart"
        noindex={true}
      />
      {/* Header */}
      <header className="border-b border-border py-4 md:py-6">
        <div className="container mx-auto px-3 md:px-4">
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-1 md:gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm md:text-base"
              aria-label="Continue shopping"
            >
              <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" aria-hidden="true" focusable="false" />
              <span className="hidden sm:inline">Continue Shopping</span>
              <span className="sm:hidden">Back</span>
            </button>
            <h1 className="font-display text-lg md:text-2xl text-foreground">
              <span className="text-gradient">Shopping Cart</span> — Amino Fuel Labs
            </h1>
            <div className="flex items-center gap-1 md:gap-2 text-foreground">
              <ShoppingBag className="w-4 h-4 md:w-5 md:h-5 text-neon-cyan" aria-hidden="true" focusable="false" />
              <span className="font-semibold text-sm md:text-base">{totalItems} items</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-3 md:px-4 py-4 pb-24 md:py-8">
        <h2 className="font-display text-2xl md:text-4xl text-foreground mb-4 md:mb-8 flex items-center gap-2 md:gap-3">
          <ShoppingBag className="w-6 h-6 md:w-10 md:h-10 text-neon-cyan" aria-hidden="true" focusable="false" />
          YOUR CART
        </h2>

        <div className="grid lg:grid-cols-3 gap-4 md:gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-3 md:space-y-4">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-[#111] border border-border rounded-xl p-3 md:p-6"
                >
                  <div className="flex gap-3 md:gap-6">
                    {/* Product Image */}
                    <div className="w-24 h-24 md:w-32 md:h-32 rounded-lg bg-black border border-border flex items-center justify-center shrink-0 overflow-hidden">
                      <PinchZoomImage
                        src={imageMap[item.id] ?? getProductImage(item.id)}
                        alt={item.name}
                        loading="lazy"
                      />
                    </div>


                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-sm md:text-xl text-foreground line-clamp-2 leading-tight">{item.name}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="secondary" className="text-[10px] md:text-xs">{item.category}</Badge>
                            <Badge className="bg-primary/20 text-primary border-primary/30 text-[10px] md:text-xs">
                              {item.purity}
                            </Badge>
                          </div>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-muted-foreground hover:text-destructive transition-colors p-1 shrink-0"
                          aria-label={`Remove ${item.name} from cart`}
                          title="Remove item from cart"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" focusable="false" />
                        </button>
                      </div>

                      {/* Price and Quantity - always visible */}
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-border">
                        <div className="flex items-center gap-1 bg-muted rounded-lg p-0.5">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center rounded-sm hover:bg-background transition-colors"
                            aria-label="Decrease item quantity"
                            title="Decrease item quantity"
                          >
                            <Minus className="w-3 h-3 md:w-4 md:h-4" aria-hidden="true" focusable="false" />
                          </button>
                          <span className="w-7 md:w-10 text-center font-semibold text-sm md:text-lg">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center rounded-sm hover:bg-background transition-colors"
                            aria-label="Increase item quantity"
                            title="Increase item quantity"
                          >
                            <Plus className="w-3 h-3 md:w-4 md:h-4" aria-hidden="true" focusable="false" />
                          </button>
                        </div>
                        <p className="text-neon-cyan font-display text-base md:text-2xl">{item.price}</p>
                      </div>
                      {(() => {
                        const parentId = PARENT_BY_CHILD[item.id] ?? item.id;
                        const cfg = PRODUCT_VARIANTS[parentId];
                        if (!cfg) return null;
                        const currentVariant =
                          cfg.values.find((v) => cfg.resolve(v).id === item.id) ?? cfg.values[0];
                        return (
                          <div className="mt-2">
                            <VariantChips
                              value={currentVariant}
                              onChange={(v) => handleVariantChange(item.id, item.quantity, v)}
                              options={cfg.options}
                              size="sm"
                            />
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Order Summary */}
          <div className="lg:sticky lg:top-8 h-fit">
            <div className="bg-[#111] border border-border rounded-xl p-3 sm:p-6">
              <h3 className="font-display text-base sm:text-xl text-foreground mb-3 sm:mb-6">ORDER SUMMARY</h3>

              {/* Summary */}
              <div className="space-y-2 border-t border-border pt-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal ({totalItems})</span>
                  <span className="text-foreground">${totalPrice.toFixed(2)}</span>
                </div>

                {b2g1Discount > 0 && (
                  <div className="flex items-center justify-between text-neon-magenta text-sm">
                    <span>Buy 2 Get 1 Free ({b2g1FreeCount} free)</span>
                    <span>-${b2g1Discount.toFixed(2)}</span>
                  </div>
                )}

                {appliedPromos.length > 0 && discountAmount > 0 && (
                  <div className="flex items-center justify-between text-neon-lime text-sm">
                    <span>Discount ({appliedPromos.map((p) => p.code).join(" + ")})</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}

                {appliedPromo && b2g1Discount > 0 && (
                  <p className="text-xs text-neon-magenta bg-muted/50 rounded-sm p-2">
                    Promo code {appliedPromo.code} is paused — Buy 2 Get 1 Free is applied instead and can't be combined.
                  </p>
                )}


                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <span className="text-foreground font-medium text-sm">Total</span>
                  <span className="font-display text-xl sm:text-3xl text-foreground">
                    ${finalPrice.toFixed(2)}
                  </span>
                </div>

                {finalPrice < 300 && (
                  <p className="text-xs text-muted-foreground">
                    🚚 Add ${(300 - finalPrice).toFixed(2)} more for FREE shipping!
                  </p>
                )}

                {finalPrice >= 300 && (
                  <p className="text-xs text-neon-lime">
                    ✓ You qualify for FREE shipping!
                  </p>
                )}

                <p className="text-xs text-muted-foreground">
                  Shipping and taxes calculated at checkout
                </p>
              </div>

              <Button
                variant="outline"
                className="w-full mt-4"
                onClick={() => navigate("/#products")}
                aria-label="Continue shopping"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" focusable="false" />
                Continue Shopping
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Bar */}
      <div className="sticky bottom-0 left-0 right-0 bg-[#111]/95 backdrop-blur-md border-t border-border p-3 md:p-4 safe-bottom z-50">
        <div className="container mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="font-display text-lg sm:text-xl text-neon-cyan">${finalPrice.toFixed(2)}</p>
          </div>
          <Button
            variant="hero"
            size="default"
            className="shrink-0 text-xs px-3 sm:px-4"
            onClick={() => navigate("/checkout")}
            aria-label="Proceed to checkout"
          >
            <span className="sm:hidden">Checkout</span>
            <span className="hidden sm:inline">Proceed to Checkout</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
