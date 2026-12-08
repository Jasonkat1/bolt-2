import { useState, useEffect, useRef } from "react";
import {
  toDlItem,
  trackAddPaymentInfo,
  trackAddShippingInfo,
  trackBeginCheckout,
  trackPurchase,
} from "@/lib/dataLayer";
import { useCart } from "@/contexts/CartContext";
import { trackCart, completeCart } from "@/lib/cartTracking";

import { useAuth } from "@/contexts/AuthContext";
import { SEO } from "@/components/SEO";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ArrowLeft, Check, Truck, Loader2, Package, Plane, Clock, MapPin, ShieldCheck, RotateCcw, Mail, Lock, AlertTriangle, Droplets, X, Tag } from "lucide-react";
import { getProductImage } from "@/utils/productImages";
import { PinchZoomImage } from "@/components/PinchZoomImage";

import { useNavigate } from "@/lib/router-compat";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useCustomerData, ShippingAddress } from "@/hooks/useCustomerData";
import { SavedAddresses } from "@/components/SavedAddresses";

// Input validation schema
const shippingSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(50, "First name too long"),
  lastName: z.string().trim().min(1, "Last name is required").max(50, "Last name too long"),
  email: z.string().trim().email("Invalid email address").max(255, "Email too long"),
  phone: z.string().trim().min(10, "Valid phone required").max(20, "Phone too long").regex(/^[\d\s\-\+\(\)]+$/, "Invalid phone format"),
  address: z.string().trim().min(5, "Address is required").max(200, "Address too long"),
  city: z.string().trim().min(2, "City is required").max(100, "City too long"),
  state: z.string().trim().min(2, "State is required").max(100, "State too long"),
  zip: z.string().trim().regex(/^\d{5}(-\d{4})?$/, "Enter a valid US ZIP (e.g. 12345 or 12345-6789)"),
  country: z.string().trim().min(2, "Country is required").max(100, "Country too long"),
});

const US_STATES = [
  { value: "AL", label: "AL - Alabama" }, { value: "AK", label: "AK - Alaska" }, { value: "AZ", label: "AZ - Arizona" },
  { value: "AR", label: "AR - Arkansas" }, { value: "CA", label: "CA - California" }, { value: "CO", label: "CO - Colorado" },
  { value: "CT", label: "CT - Connecticut" }, { value: "DE", label: "DE - Delaware" }, { value: "FL", label: "FL - Florida" },
  { value: "GA", label: "GA - Georgia" }, { value: "HI", label: "HI - Hawaii" }, { value: "ID", label: "ID - Idaho" },
  { value: "IL", label: "IL - Illinois" }, { value: "IN", label: "IN - Indiana" }, { value: "IA", label: "IA - Iowa" },
  { value: "KS", label: "KS - Kansas" }, { value: "KY", label: "KY - Kentucky" }, { value: "LA", label: "LA - Louisiana" },
  { value: "ME", label: "ME - Maine" }, { value: "MD", label: "MD - Maryland" }, { value: "MA", label: "MA - Massachusetts" },
  { value: "MI", label: "MI - Michigan" }, { value: "MN", label: "MN - Minnesota" }, { value: "MS", label: "MS - Mississippi" },
  { value: "MO", label: "MO - Missouri" }, { value: "MT", label: "MT - Montana" }, { value: "NE", label: "NE - Nebraska" },
  { value: "NV", label: "NV - Nevada" }, { value: "NH", label: "NH - New Hampshire" }, { value: "NJ", label: "NJ - New Jersey" },
  { value: "NM", label: "NM - New Mexico" }, { value: "NY", label: "NY - New York" }, { value: "NC", label: "NC - North Carolina" },
  { value: "ND", label: "ND - North Dakota" }, { value: "OH", label: "OH - Ohio" }, { value: "OK", label: "OK - Oklahoma" },
  { value: "OR", label: "OR - Oregon" }, { value: "PA", label: "PA - Pennsylvania" }, { value: "RI", label: "RI - Rhode Island" },
  { value: "SC", label: "SC - South Carolina" }, { value: "SD", label: "SD - South Dakota" }, { value: "TN", label: "TN - Tennessee" },
  { value: "TX", label: "TX - Texas" }, { value: "UT", label: "UT - Utah" }, { value: "VT", label: "VT - Vermont" },
  { value: "VA", label: "VA - Virginia" }, { value: "WA", label: "WA - Washington" }, { value: "WV", label: "WV - West Virginia" },
  { value: "WI", label: "WI - Wisconsin" }, { value: "WY", label: "WY - Wyoming" }, { value: "DC", label: "DC - District of Columbia" },
];

type CheckoutStep = "shipping" | "confirmation";

export const Checkout = () => {
  const { items, totalPrice, clearCart, appliedPromo, appliedPromos, promoCodeString, discountAmount, finalPrice, bulkDiscount, hasBulkDiscount, totalItems, b2g1Discount, b2g1FreeCount, addItem, applyPromoCode, removePromoCode, canStackMorePromos } = useCart();
  
  const { user } = useAuth();
  const { addresses, defaultAddress: markedDefault, addAddress, createOrder } = useCustomerData();
  // Fall back to the first saved address so a selection always exists.
  const defaultAddress = markedDefault ?? addresses[0] ?? null;
  
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState<CheckoutStep>("shipping");
  const [isProcessing, setIsProcessing] = useState(false);
  const [shippingMethod, setShippingMethod] = useState<"standard" | "express">("standard");
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [saveAddress, setSaveAddress] = useState(true);
  const [signUpForPromotions, setSignUpForPromotions] = useState(true);
  const [promoInput, setPromoInput] = useState("");
  const [promoMessage, setPromoMessage] = useState<{ text: string; success: boolean } | null>(null);
  const [isCheckingPromo, setIsCheckingPromo] = useState(false);
  const [first20VerifiedEmail, setFirst20VerifiedEmail] = useState<string | null>(null);

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return;
    const normalizedCode = promoInput.trim().toUpperCase();

    setIsCheckingPromo(true);
    try {
      if (normalizedCode === "FIRST20") {
        // Never leave FIRST20 active while eligibility is being checked.
        removePromoCode("FIRST20");
        setFirst20VerifiedEmail(null);

        const normalizedEmail = shippingInfo.email.trim().toLowerCase();
        if (!z.string().email().safeParse(normalizedEmail).success) {
          setPromoMessage({
            text: "Enter your checkout email above before applying FIRST20.",
            success: false,
          });
          return;
        }

        // Check guest/repeat-customer history securely before activating the code.
        const { error: eligibilityError } = await supabase.functions.invoke("create-payment", {
          body: {
            items: items.map((item) => ({
              id: item.id,
              name: item.name,
              price: item.price,
              quantity: item.quantity,
            })),
            email: normalizedEmail,
            promoCode: normalizedCode,
            shippingMethod,
            dryRun: true,
          },
        });

        if (eligibilityError) {
          setPromoMessage({
            text: "FIRST20 is for first-time buyers only and is not active for this customer.",
            success: false,
          });
          return;
        }

        const result = await applyPromoCode(normalizedCode);
        setPromoMessage({ text: result.message, success: result.success });
        if (result.success) {
          setFirst20VerifiedEmail(normalizedEmail);
          setPromoInput("");
        }
        return;
      }

      const result = await applyPromoCode(normalizedCode);
      setPromoMessage({ text: result.message, success: result.success });
      if (result.success) {
        setPromoInput("");
      }
    } finally {
      setIsCheckingPromo(false);
    }
  };
  const [showBAWaterModal, setShowBAWaterModal] = useState(false);
  const [baWaterDismissed, setBaWaterDismissed] = useState(false);
  
  const [shippingInfo, setShippingInfo] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zip: "",
    country: "United States",
  });
  
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  
  // Pre-fill form with default address if logged in
  useEffect(() => {
    if (defaultAddress && !shippingInfo.firstName) {
      const [firstName, ...lastNameParts] = defaultAddress.full_name.split(" ");
      setShippingInfo({
        firstName: firstName || "",
        lastName: lastNameParts.join(" ") || "",
        email: user?.email || "",
        phone: defaultAddress.phone || "",
        address: defaultAddress.address_line1,
        city: defaultAddress.city,
        state: defaultAddress.state,
        zip: defaultAddress.postal_code,
        country: defaultAddress.country,
      });
      setSelectedAddressId(defaultAddress.id);
    } else if (user?.email && !shippingInfo.email) {
      setShippingInfo(prev => ({ ...prev, email: user.email || "" }));
    } else if (!user && !shippingInfo.firstName) {
      // Returning guest: pre-fill from details remembered in this browser.
      try {
        const saved = window.localStorage.getItem("afl_checkout_info");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && typeof parsed === "object") {
            setShippingInfo(prev => ({
              ...prev,
              ...Object.fromEntries(
                Object.entries(parsed).filter(([k, v]) => k in prev && typeof v === "string"),
              ),
            }));
          }
        }
      } catch {
        /* ignore unreadable saved details */
      }
    }
  }, [defaultAddress, user]);

  // Record that this cart reached checkout (with the email once typed) for the unfinished-cart report.
  useEffect(() => {
    if (items.length === 0) return;
    const t = window.setTimeout(() => trackCart(items, { email: shippingInfo.email, reachedCheckout: true }), 2000);
    return () => window.clearTimeout(t);
  }, [items, shippingInfo.email]);

  // FIRST20 eligibility is tied to the checkout email. If the email changes,
  // deactivate the code until the new customer identity is checked.
  useEffect(() => {
    if (!first20VerifiedEmail) return;
    if (shippingInfo.email.trim().toLowerCase() === first20VerifiedEmail) return;
    removePromoCode("FIRST20");
    setFirst20VerifiedEmail(null);
    setPromoMessage({
      text: "FIRST20 was removed. Apply it again to verify the new checkout email.",
      success: false,
    });
  }, [shippingInfo.email, first20VerifiedEmail, removePromoCode]);

  // Check for BA water reminder
  useEffect(() => {
    if (items.length === 0) return;
    const hasBAWater = items.some((item) => item.id === 999 || item.id === 998);
    if (!hasBAWater && !baWaterDismissed) {
      setShowBAWaterModal(true);
    }
  }, [items, baWaterDismissed]);

  const handleAddStarterKit = () => {
    addItem({
      id: 999,
      name: "Reconstitution BA Water & syringes",
      category: "Supplies",
      price: "$37.99",
      purity: "USP Grade",
      rating: 5.0,
      description: "Complete starter kit with Bacteriostatic Water (BAC Water) for reconstitution and syringes. Everything you need to get started with peptide research.",
      color: "cyan",
      molecularFormula: "",
      molecularWeight: "",
      form: "",
      storage: "",
      researchFocus: [],
    });
    setShowBAWaterModal(false);
    toast({
      title: "Added to Cart",
      description: "Reconstitution BA Water & syringes added to your order.",
    });
  };

  const handleAddWaterOnly = () => {
    addItem({
      id: 998,
      name: "BA Water 10mL",
      category: "Supplies",
      price: "$25.00",
      purity: "USP Grade",
      rating: 5.0,
      description: "Sterile 10mL Bacteriostatic Water (BAC Water) for peptide reconstitution. Water only — no syringes included.",
      color: "cyan",
      molecularFormula: "",
      molecularWeight: "",
      form: "",
      storage: "",
      researchFocus: [],
    });
    setShowBAWaterModal(false);
    toast({
      title: "Added to Cart",
      description: "BA Water 10mL added to your order.",
    });
  };

  const handleDismissBAWater = () => {
    setShowBAWaterModal(false);
    setBaWaterDismissed(true);
  };

  // Handle saved address selection
  const handleAddressSelect = (address: ShippingAddress) => {
    setSelectedAddressId(address.id);
    const [firstName, ...lastNameParts] = address.full_name.split(" ");
    setShippingInfo({
      firstName: firstName || "",
      lastName: lastNameParts.join(" ") || "",
      email: user?.email || shippingInfo.email,
      phone: address.phone || "",
      address: address.address_line1,
      city: address.city,
      state: address.state,
      zip: address.postal_code,
      country: address.country,
    });
    setShowAddressForm(false);
  };

  // Shipping threshold uses the discounted subtotal so it matches Cart and the server receipt
  const standardShippingCost = finalPrice >= 300 ? 0 : 9.99;
  const expressShippingCost = finalPrice >= 300 ? 14.99 : 24.99;
  const shippingCost = shippingMethod === "express" ? expressShippingCost : standardShippingCost;
  
  const tax = finalPrice * 0.08625;
  const grandTotal = finalPrice + shippingCost + tax;



  const currentStep = step;

  const dlItems = () =>
    items.map((i) =>
      toDlItem({ id: i.id, name: i.name, price: i.price, quantity: i.quantity, category: i.category }),
    );

  // Server-side GTM: begin_checkout once the cart is known.
  const beginCheckoutFired = useRef(false);
  useEffect(() => {
    if (beginCheckoutFired.current || items.length === 0 || step !== "shipping") return;
    beginCheckoutFired.current = true;
    trackBeginCheckout(dlItems(), Math.round(finalPrice * 100) / 100);
  }, [items, step, finalPrice]);

  const handleShippingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    
    // Validate shipping info
    const result = shippingSchema.safeParse(shippingInfo);
    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          errors[err.path[0] as string] = err.message;
        }
      });
      setValidationErrors(errors);
      // A saved address with missing details: open the form so the
      // highlighted fields are actually visible.
      if (!showAddressForm) setShowAddressForm(true);
      toast({
        title: "Validation Error",
        description: "Please correct the highlighted fields.",
        variant: "destructive",
      });
      return;
    }
    
    // Save address if user is logged in and opted to save
    if (user && saveAddress && !selectedAddressId) {
      await addAddress({
        full_name: `${shippingInfo.firstName} ${shippingInfo.lastName}`,
        address_line1: shippingInfo.address,
        address_line2: null,
        city: shippingInfo.city,
        state: shippingInfo.state,
        postal_code: shippingInfo.zip,
        country: shippingInfo.country,
        phone: shippingInfo.phone,
        is_default: addresses.length === 0,
      });
    }
    
    setValidationErrors({});
    
    // Submit order via email instead of Stripe
    await handleSubmitOrder();
  };

  // Inline validation on blur for better UX
  const handleFieldBlur = (field: string) => {
    const fieldSchema = shippingSchema.shape[field as keyof typeof shippingSchema.shape];
    if (!fieldSchema) return;
    const result = fieldSchema.safeParse(shippingInfo[field as keyof typeof shippingInfo]);
    setValidationErrors(prev => {
      if (!result.success) {
        return { ...prev, [field]: result.error.errors[0]?.message || "Invalid" };
      }
      const { [field]: _, ...rest } = prev;
      return rest;
    });
  };

  const handleSubmitOrder = async () => {
    setIsProcessing(true);
    const analyticsItems = dlItems();
    let orderSaved = false;
    let orderSaveFailed = false;
    try {
      trackAddShippingInfo(
        analyticsItems,
        Math.round(grandTotal * 100) / 100,
        shippingMethod === "express" ? "Express" : "Standard",
      );
      trackAddPaymentInfo(analyticsItems, Math.round(grandTotal * 100) / 100, "Email payment link");
      const orderData = {
        items: items.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
        shipping: {
          firstName: shippingInfo.firstName,
          lastName: shippingInfo.lastName,
          email: shippingInfo.email,
          phone: shippingInfo.phone,
          address: shippingInfo.address,
          city: shippingInfo.city,
          state: shippingInfo.state,
          zipCode: shippingInfo.zip,
        },
        subtotal: totalPrice,
        discount: discountAmount,
        bulkDiscount: hasBulkDiscount ? bulkDiscount : 0,
        shippingCost,
        shippingMethod: shippingMethod === "express" ? "Express" : "Standard",
        tax,
        total: grandTotal,
        promoCode: promoCodeString ?? undefined,
      };

      // Save order FIRST for signed-in users, so a rejected order never
      // sends emails (and a retry can't duplicate them).
      if (user) {
        const savedOrder = await createOrder({
          subtotal: totalPrice,
          shipping_cost: shippingCost,
          tax,
          total: grandTotal,
          promo_code: promoCodeString,
          shipping_method: shippingMethod,
          shipping_address_id: selectedAddressId || undefined,
          notes: `Payment link to be sent via email to ${shippingInfo.email}`,
          items: items.map((item) => ({
            product_id: String(item.id),
            product_name: item.name,
            quantity: item.quantity,
            unit_price: parseFloat(item.price.replace("$", "")),
            total_price: parseFloat(item.price.replace("$", "")) * item.quantity,
          })),
        });
        if (!savedOrder) {
          // createOrder already showed the reason to the shopper.
          orderSaveFailed = true;
          throw new Error("Failed to save order");
        }
        orderSaved = true;
      }

      // Send order confirmation email to customer and admin
      const { error } = await supabase.functions.invoke("send-transactional-email", {
        body: { templateName: "order-confirmation", ...orderData },
      });

      if (error) {
        console.error("Failed to send order email:", error);
        // Treat a failed order email as a failed order: show an error, never
        // a confirmation the customer can't rely on.
        throw new Error("Order confirmation email failed");
      }

      trackPurchase({
        transactionId: `AFL-${Date.now().toString(36).toUpperCase()}`,
        value: Math.round(grandTotal * 100) / 100,
        tax: Math.round(tax * 100) / 100,
        shipping: Math.round(shippingCost * 100) / 100,
        items: analyticsItems,
        coupon: promoCodeString ?? null,
        userData: {
          phone: shippingInfo.phone,
          address: {
            first_name: shippingInfo.firstName,
            last_name: shippingInfo.lastName,
            city: shippingInfo.city,
            state: shippingInfo.state,
            postal_code: shippingInfo.zip,
            country: "US",
          },
        },
      });

      // Remember the shopper's details in this browser so a returning
      // guest's next checkout is pre-filled.
      try {
        window.localStorage.setItem("afl_checkout_info", JSON.stringify(shippingInfo));
      } catch {
        /* storage unavailable — skip */
      }

      completeCart();
      clearCart();
      setStep("confirmation");
    } catch (error) {
      console.error("Order submission failed:", error);
      if (orderSaveFailed) {
        // Reason already shown; nothing was emailed, so retry is safe.
      } else if (orderSaved) {
        completeCart();
        clearCart();
        toast({
          title: "Order received — email not sent",
          description:
            "Your order was received, but we couldn't send the confirmation email. Please don't resubmit — contact support.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Order Error",
          description: "Something went wrong. Please try again or contact support.",
          variant: "destructive",
        });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  if (items.length === 0 && step !== "confirmation") {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <SEO 
          title="Secure Checkout"
          description="Complete your order for research-grade peptides. Secure payment processing with Stripe. Fast US shipping available."
          canonical="/checkout"
          noindex={true}
        />
        <div className="text-center">
          <h1 className="font-display text-4xl text-foreground mb-4">Your cart is empty</h1>
          <Button onClick={() => navigate("/")} variant="default">
            Continue Shopping
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <SEO 
        title="Secure Checkout"
        description="Complete your order for research-grade peptides. Secure payment processing with Stripe. Fast US shipping available."
        canonical="/checkout"
        noindex={true}
      />
      {/* Header */}
      <header className="border-b border-border py-4 md:py-6">
        <div className="container mx-auto px-3 md:px-4">
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-1 md:gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm md:text-base"
              aria-label="Back to shop"
            >
              <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" aria-hidden="true" focusable="false" />
              <span className="hidden sm:inline">Back to Shop</span>
              <span className="sm:hidden">Back</span>
            </button>
            <h1 className="font-display text-lg md:text-2xl text-foreground">
              <span className="text-gradient">Secure Checkout</span> — Amino Fuel Labs
            </h1>
            <div className="flex items-center gap-1 md:gap-2 text-muted-foreground">
              <Lock className="w-4 h-4" />
              <span className="text-xs md:text-sm">Secure Checkout</span>
            </div>
          </div>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="container mx-auto px-3 md:px-4 py-4 pb-28 md:py-8">
        <div className="flex items-center justify-center gap-1.5 sm:gap-2 md:gap-4 mb-4 sm:mb-6 md:mb-12">
          {["shipping", "confirmation"].map((s, index) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center font-semibold text-xs sm:text-sm md:text-base transition-all ${
                  currentStep === s
                    ? "bg-neon-cyan text-background"
                    : index < ["shipping", "confirmation"].indexOf(currentStep)
                    ? "bg-neon-lime text-background"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {index < ["shipping", "confirmation"].indexOf(currentStep) ? (
                  <Check className="w-4 h-4 sm:w-5 sm:h-5" />
                ) : (
                  index + 1
                )}
              </div>
              {index < 1 && (
                <div
                  className={`w-5 sm:w-8 md:w-16 h-1 mx-1 md:mx-2 transition-all ${
                    index < ["shipping", "confirmation"].indexOf(currentStep)
                      ? "bg-neon-lime"
                      : "bg-muted"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-6 md:gap-12">
          {/* Form Section */}
          <div className="max-w-2xl mx-auto w-full">
            {currentStep === "shipping" && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <div className="flex items-center gap-2 mb-4 md:mb-6">
                  <Truck className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-neon-cyan" />
                  <h2 className="font-display text-lg sm:text-xl md:text-3xl text-foreground">SHIPPING INFORMATION</h2>
                </div>
                
                {/* Saved Addresses Section for logged-in users */}
                {user && addresses.length > 0 && !showAddressForm && (
                  <div className="mb-4 sm:mb-6">
                    <div className="flex items-center gap-2 mb-3">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span className="text-xs sm:text-sm font-medium">Saved Addresses</span>
                    </div>
                    <SavedAddresses
                      addresses={addresses}
                      selectedId={selectedAddressId || undefined}
                      onSelect={handleAddressSelect}
                      onAddNew={() => {
                        setSelectedAddressId(null);
                        setShowAddressForm(true);
                        setShippingInfo({
                          firstName: "",
                          lastName: "",
                          email: user?.email || "",
                          phone: "",
                          address: "",
                          city: "",
                          state: "",
                          zip: "",
                          country: "United States",
                        });
                      }}
                      showActions={false}
                    />
                  </div>
                )}
                
                {(!user || addresses.length === 0 || showAddressForm) && (
                <form id="shipping-form" onSubmit={handleShippingSubmit} className="space-y-4 sm:space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        value={shippingInfo.firstName}
                        onChange={(e) =>
                          setShippingInfo({ ...shippingInfo, firstName: e.target.value })
                        }
                        onBlur={() => handleFieldBlur("firstName")}
                        maxLength={50}
                        required
                        className={`bg-[#111] border-border ${validationErrors.firstName ? 'border-destructive' : ''}`}
                        aria-invalid={!!validationErrors.firstName}
                      />
                      {validationErrors.firstName && (
                        <p className="text-xs text-destructive">{validationErrors.firstName}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        value={shippingInfo.lastName}
                        onChange={(e) =>
                          setShippingInfo({ ...shippingInfo, lastName: e.target.value })
                        }
                        onBlur={() => handleFieldBlur("lastName")}
                        maxLength={50}
                        required
                        className={`bg-[#111] border-border ${validationErrors.lastName ? 'border-destructive' : ''}`}
                        aria-invalid={!!validationErrors.lastName}
                      />
                      {validationErrors.lastName && (
                        <p className="text-xs text-destructive">{validationErrors.lastName}</p>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={shippingInfo.email}
                        onChange={(e) =>
                          setShippingInfo({ ...shippingInfo, email: e.target.value })
                        }
                        onBlur={() => handleFieldBlur("email")}
                        maxLength={255}
                        required
                        className={`bg-[#111] border-border ${validationErrors.email ? 'border-destructive' : ''}`}
                        aria-invalid={!!validationErrors.email}
                      />
                      {validationErrors.email && (
                        <p className="text-xs text-destructive">{validationErrors.email}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={shippingInfo.phone}
                        onChange={(e) =>
                          setShippingInfo({ ...shippingInfo, phone: e.target.value })
                        }
                        onBlur={() => handleFieldBlur("phone")}
                        maxLength={20}
                        required
                        className={`bg-[#111] border-border ${validationErrors.phone ? 'border-destructive' : ''}`}
                        aria-invalid={!!validationErrors.phone}
                      />
                      {validationErrors.phone && (
                        <p className="text-xs text-destructive">{validationErrors.phone}</p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Input
                      id="address"
                      value={shippingInfo.address}
                      onChange={(e) =>
                        setShippingInfo({ ...shippingInfo, address: e.target.value })
                      }
                      onBlur={() => handleFieldBlur("address")}
                      maxLength={200}
                      required
                      className={`bg-[#111] border-border ${validationErrors.address ? 'border-destructive' : ''}`}
                      aria-invalid={!!validationErrors.address}
                    />
                    {validationErrors.address && (
                      <p className="text-xs text-destructive">{validationErrors.address}</p>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        value={shippingInfo.city}
                        onChange={(e) =>
                          setShippingInfo({ ...shippingInfo, city: e.target.value })
                        }
                        onBlur={() => handleFieldBlur("city")}
                        maxLength={100}
                        required
                        className={`bg-[#111] border-border ${validationErrors.city ? 'border-destructive' : ''}`}
                        aria-invalid={!!validationErrors.city}
                      />
                      {validationErrors.city && (
                        <p className="text-xs text-destructive">{validationErrors.city}</p>
                      )}
                    </div>
                     <div className="space-y-2">
                      <Label htmlFor="state">State</Label>
                      <Select
                        value={shippingInfo.state}
                        onValueChange={(val) => {
                          setShippingInfo({ ...shippingInfo, state: val });
                          if (validationErrors.state) setValidationErrors(prev => ({ ...prev, state: "" }));
                        }}
                      >
                        <SelectTrigger
                          id="state"
                          className={`bg-[#111] border-border ${validationErrors.state ? 'border-destructive' : ''}`}
                          aria-invalid={!!validationErrors.state}
                        >
                          <SelectValue placeholder="Select state" />
                        </SelectTrigger>
                        <SelectContent className="max-h-60">
                          {US_STATES.map((s) => (
                            <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {validationErrors.state && (
                        <p className="text-xs text-destructive">{validationErrors.state}</p>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="zip">ZIP Code</Label>
                      <Input
                        id="zip"
                        value={shippingInfo.zip}
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^\d-]/g, '').slice(0, 10);
                          setShippingInfo(prev => ({ ...prev, zip: val }));
                          // Auto-detect city/state from 5-digit ZIP
                          const digits = val.replace(/-/g, '').slice(0, 5);
                          if (/^\d{5}$/.test(digits)) {
                            fetch(`https://api.zippopotam.us/us/${digits}`)
                              .then(r => r.ok ? r.json() : null)
                              .then(data => {
                                if (data?.places?.[0]) {
                                  const place = data.places[0];
                                  setShippingInfo(prev => ({
                                    ...prev,
                                    city: place["place name"] || prev.city,
                                    state: place["state abbreviation"] || prev.state,
                                  }));
                                  setValidationErrors(prev => ({ ...prev, city: "", state: "" }));
                                }
                              })
                              .catch(() => {});
                          }
                        }}
                        onBlur={() => handleFieldBlur("zip")}
                        maxLength={10}
                        placeholder="12345 or 12345-6789"
                        required
                        className={`bg-[#111] border-border ${validationErrors.zip ? 'border-destructive' : ''}`}
                        aria-invalid={!!validationErrors.zip}
                      />
                      {validationErrors.zip && (
                        <p className="text-xs text-destructive">{validationErrors.zip}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="country">Country</Label>
                      <Input
                        id="country"
                        value={shippingInfo.country}
                        onChange={(e) =>
                          setShippingInfo({ ...shippingInfo, country: e.target.value })
                        }
                        onBlur={() => handleFieldBlur("country")}
                        maxLength={100}
                        required
                        className={`bg-[#111] border-border ${validationErrors.country ? 'border-destructive' : ''}`}
                        aria-invalid={!!validationErrors.country}
                      />
                      {validationErrors.country && (
                        <p className="text-xs text-destructive">{validationErrors.country}</p>
                      )}
                    </div>
                  </div>
                  
                  {/* Shipping Method Selection */}
                  <div className="space-y-3">
                    <Label className="text-base">Shipping Method</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <button
                        type="button"
                        onClick={() => setShippingMethod("standard")}
                        className={`p-3 sm:p-4 rounded-xl border-2 transition-all text-left ${
                          shippingMethod === "standard"
                            ? "border-neon-cyan bg-neon-cyan/10"
                            : "border-border bg-[#111] hover:border-muted-foreground"
                        }`}
                      >
                        <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
                          <Package className="w-4 h-4 sm:w-5 sm:h-5 text-neon-cyan" />
                          <span className="font-semibold text-foreground">Standard</span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-1">5-7 business days</p>
                        <p className="text-sm font-semibold text-foreground">
                          {totalPrice >= 500 ? (
                            <span className="text-neon-lime">FREE</span>
                          ) : (
                            "$9.99"
                          )}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShippingMethod("express")}
                        className={`p-3 sm:p-4 rounded-xl border-2 transition-all text-left ${
                          shippingMethod === "express"
                            ? "border-neon-cyan bg-neon-cyan/10"
                            : "border-border bg-[#111] hover:border-muted-foreground"
                        }`}
                      >
                        <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
                          <Plane className="w-4 h-4 sm:w-5 sm:h-5 text-neon-lime" />
                          <span className="font-semibold text-foreground">Express</span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-1">1-3 business days</p>
                        <p className="text-sm font-semibold text-foreground">
                          {totalPrice >= 500 ? "$14.99" : "$24.99"}
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* Shipping Policy Details */}
                   <div className="bg-muted/30 rounded-xl p-3 sm:p-4 border border-border space-y-2 sm:space-y-3">
                    <h4 className="font-semibold text-foreground flex items-center gap-2">
                      <Truck className="w-4 h-4 text-neon-cyan" />
                      Shipping Details
                    </h4>
                    <div className="grid gap-2 text-sm">
                      <div className="flex items-start gap-2">
                        <Package className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                        <p className="text-muted-foreground">
                          <span className="text-foreground font-medium">Free shipping</span> on orders over $300
                        </p>
                      </div>
                      <div className="flex items-start gap-2">
                        <Clock className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                        <p className="text-muted-foreground">
                          Orders placed before 2pm EST ship <span className="text-foreground font-medium">same day</span>
                        </p>
                      </div>
                      <div className="flex items-start gap-2">
                        <ShieldCheck className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                        <p className="text-muted-foreground">
                          All packages are <span className="text-foreground font-medium">discreetly shipped</span> with no external branding
                        </p>
                      </div>
                      <div className="flex items-start gap-2">
                        <RotateCcw className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                        <p className="text-muted-foreground">
                          <span className="text-foreground font-medium">15-day return policy</span> for unopened items
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Save Address Checkbox for logged-in users */}
                  {user && !selectedAddressId && (
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="saveAddress"
                        checked={saveAddress}
                        onCheckedChange={(checked) => setSaveAddress(checked === true)}
                      />
                      <Label htmlFor="saveAddress" className="text-sm text-muted-foreground cursor-pointer">
                        Save this address for future orders
                      </Label>
                    </div>
                  )}

                  {/* Sign Up for Promotions */}
                  <div className="flex items-start space-x-3 bg-neon-lime/15 rounded-xl p-3 sm:p-4 border-2 border-neon-lime">
                    <Checkbox
                      id="signUpPromotions"
                      checked={signUpForPromotions}
                      onCheckedChange={(checked) => setSignUpForPromotions(checked === true)}
                      className="mt-0.5"
                    />
                    <div className="space-y-1">
                      <Label
                        htmlFor="signUpPromotions"
                        className="text-sm font-bold text-neon-lime cursor-pointer flex items-center gap-2"
                      >
                        <Mail className="w-4 h-4 text-neon-lime" />
                        Sign up for exclusive promotions
                      </Label>
                      <p className="text-xs font-semibold text-neon-lime">
                        Get early access to sales, new products, and exclusive discounts. Unsubscribe anytime.
                      </p>
                    </div>
                  </div>

                </form>
                )}
                
                {/* Continue button when using saved address */}
                {user && addresses.length > 0 && !showAddressForm && selectedAddressId && (
                  <form id="shipping-form" onSubmit={handleShippingSubmit} className="space-y-4 sm:space-y-6 mt-4 sm:mt-6">
                    {/* Shipping Method Selection */}
                    <div className="space-y-3">
                      <Label className="text-base">Shipping Method</Label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        <button
                          type="button"
                          onClick={() => setShippingMethod("standard")}
                          className={`p-3 sm:p-4 rounded-xl border-2 transition-all text-left ${
                            shippingMethod === "standard"
                              ? "border-neon-cyan bg-neon-cyan/10"
                              : "border-border bg-[#111] hover:border-muted-foreground"
                          }`}
                        >
                          <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
                            <Package className="w-4 h-4 sm:w-5 sm:h-5 text-neon-cyan" />
                            <span className="font-semibold text-foreground">Standard</span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-1">5-7 business days</p>
                          <p className="text-sm font-semibold text-foreground">
                            {totalPrice >= 500 ? (
                              <span className="text-neon-lime">FREE</span>
                            ) : (
                              "$9.99"
                            )}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => setShippingMethod("express")}
                          className={`p-3 sm:p-4 rounded-xl border-2 transition-all text-left ${
                            shippingMethod === "express"
                              ? "border-neon-cyan bg-neon-cyan/10"
                              : "border-border bg-[#111] hover:border-muted-foreground"
                          }`}
                        >
                          <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
                            <Plane className="w-4 h-4 sm:w-5 sm:h-5 text-neon-lime" />
                            <span className="font-semibold text-foreground">Express</span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-1">1-3 business days</p>
                          <p className="text-sm font-semibold text-foreground">
                            {totalPrice >= 500 ? "$14.99" : "$24.99"}
                          </p>
                        </button>
                      </div>
                    </div>

                    {/* Shipping Policy Details */}
                    <div className="bg-muted/30 rounded-xl p-3 sm:p-4 border border-border space-y-2 sm:space-y-3">
                      <h4 className="font-semibold text-foreground flex items-center gap-2">
                        <Truck className="w-4 h-4 text-neon-cyan" />
                        Shipping Details
                      </h4>
                      <div className="grid gap-2 text-sm">
                        <div className="flex items-start gap-2">
                          <Package className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                          <p className="text-muted-foreground">
                            <span className="text-foreground font-medium">Free shipping</span> on orders over $300
                          </p>
                        </div>
                        <div className="flex items-start gap-2">
                          <Clock className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                          <p className="text-muted-foreground">
                            Orders placed before 2pm EST ship <span className="text-foreground font-medium">same day</span>
                          </p>
                        </div>
                        <div className="flex items-start gap-2">
                          <ShieldCheck className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                          <p className="text-muted-foreground">
                            All packages are <span className="text-foreground font-medium">discreetly shipped</span> with no external branding
                          </p>
                        </div>
                        <div className="flex items-start gap-2">
                          <RotateCcw className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                          <p className="text-muted-foreground">
                            <span className="text-foreground font-medium">15-day return policy</span> for unopened items
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Sign Up for Promotions */}
                    <div className="flex items-start space-x-3 bg-neon-lime/15 rounded-xl p-3 sm:p-4 border-2 border-neon-lime">
                      <Checkbox
                        id="signUpPromotionsSaved"
                        checked={signUpForPromotions}
                        onCheckedChange={(checked) => setSignUpForPromotions(checked === true)}
                        className="mt-0.5"
                      />
                      <div className="space-y-1">
                        <Label
                          htmlFor="signUpPromotionsSaved"
                          className="text-sm font-bold text-neon-lime cursor-pointer flex items-center gap-2"
                        >
                          <Mail className="w-4 h-4 text-neon-lime" />
                          Sign up for exclusive promotions
                        </Label>
                        <p className="text-xs font-semibold text-neon-lime">
                          Get early access to sales, new products, and exclusive discounts. Unsubscribe anytime.
                        </p>
                      </div>
                    </div>

                  </form>
                )}

                {/* Promo Code — under shipping so first-time buyer eligibility can be verified */}
                <div className="mt-6 pt-6 border-t border-border">
                  <div className="flex items-center gap-2 mb-2">
                    <Tag
                      className="afl-pay-glow-icon w-4 h-4 text-neon-lime"
                    />
                    <span
                      className="afl-pay-glow-text text-sm font-bold text-neon-lime"
                    >
                      Promo Code
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3">
                    Have a code? Enter it here
                  </p>

                  {appliedPromos.length > 0 && (
                    <div className="space-y-2 mb-2">
                      {appliedPromos.map((p) => (
                        <div
                          key={p.code}
                          className="flex items-center justify-between bg-neon-lime/10 border border-neon-lime/30 rounded-lg p-2 sm:p-3"
                        >
                          <div className="flex items-center gap-2">
                            <Check className="w-4 h-4 text-neon-lime" />
                            <span className="text-sm font-medium text-neon-lime">{p.code}</span>
                            <span className="text-xs text-muted-foreground">({p.discount}% off)</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removePromoCode(p.code)}
                            className="text-muted-foreground hover:text-foreground transition-colors"
                            aria-label={`Remove promo code ${p.code}`}
                            title="Remove promo code"
                          >
                            <X className="w-4 h-4" aria-hidden="true" focusable="false" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  {appliedPromos.length === 0 && (
                    <div className="flex gap-2">
                      <Input
                        placeholder="Enter code"
                        value={promoInput}
                        onChange={(e) => {
                          setPromoInput(e.target.value);
                          setPromoMessage(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleApplyPromo();
                          }
                        }}
                        className="flex-1 bg-muted border-border h-9"
                        aria-invalid={promoMessage?.success === false}
                        aria-describedby={promoMessage ? "promo-code-message" : undefined}
                      />
                      <Button type="button" variant="outline" onClick={handleApplyPromo} disabled={isCheckingPromo} className="shrink-0 h-9 px-3" aria-label="Apply discount code">
                        {isCheckingPromo ? <Loader2 className="w-4 h-4 animate-spin" aria-label="Checking code" /> : "Apply"}
                      </Button>
                    </div>
                  )}

                  {promoMessage && (
                    <p id="promo-code-message" role="status" className={`text-xs mt-2 ${promoMessage.success ? "text-neon-lime" : "text-destructive"}`}>
                      {promoMessage.text}
                    </p>
                  )}
                </div>
              </motion.div>
            )}


            {currentStep === "confirmation" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12"
              >
                <div className="w-20 h-20 bg-neon-lime rounded-full flex items-center justify-center mx-auto mb-6">
                  <Check className="w-10 h-10 text-background" />
                </div>
                <h2 className="font-display text-2xl md:text-4xl text-foreground mb-4">ORDER RECEIVED!</h2>
                <p className="text-muted-foreground mb-2">Thank you for your order.</p>
                <p className="text-muted-foreground mb-4">
                  A confirmation email has been sent to your email address with your order details.
                </p>
                <p className="text-muted-foreground mb-8 text-sm max-w-md mx-auto">
                  A secured payment link will be emailed to you shortly after placing your order. Please check Your SPAM / JUNK email. Thank you for your continued support 🙏
                </p>
                <Button onClick={() => navigate("/")} variant="hero" size="lg">
                  Continue Shopping
                </Button>
              </motion.div>
            )}
          </div>

          {/* Order Summary */}
          {currentStep !== "confirmation" && (
            <div className="max-w-2xl mx-auto w-full">
              <div className="bg-[#111] border border-border rounded-xl p-4 sm:p-6">
                <h3 className="font-display text-lg sm:text-xl text-foreground mb-4 sm:mb-6">ORDER SUMMARY</h3>
                
                {/* Free Shipping Progress */}
                {totalPrice < 300 ? (
                  <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-muted/50 rounded-lg border border-border">
                    <div className="flex items-center gap-2 mb-2">
                      <Truck className="w-4 h-4 text-neon-cyan" />
                      <span className="text-sm text-foreground font-medium">
                        Add ${(300 - totalPrice).toFixed(2)} more for FREE shipping!
                      </span>
                    </div>
                    <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-neon-cyan to-neon-lime transition-all duration-500"
                        style={{ width: `${Math.min((totalPrice / 300) * 100, 100)}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      ${totalPrice.toFixed(2)} / $300.00
                    </p>
                  </div>
                ) : (
                  <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-neon-lime/10 rounded-lg border border-neon-lime/30">
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-neon-lime" />
                      <span className="text-sm text-neon-lime font-medium">
                        You qualify for FREE shipping!
                      </span>
                    </div>
                  </div>
                )}

                <div className="space-y-2 mb-4 sm:mb-6">
                  {items.map((item) => (
                    <div key={item.id} className="p-2 bg-muted/30 rounded-lg border border-border">
                      <div className="flex gap-2 sm:gap-3">
                        <div className="w-10 h-10 sm:w-16 sm:h-16 rounded-lg bg-black border border-border flex items-center justify-center shrink-0 overflow-hidden">
                          <PinchZoomImage
                            src={getProductImage(item.id)}
                            alt={item.name}
                            loading="lazy"
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-1">
                            <p className="font-display text-xs sm:text-base text-foreground leading-tight truncate">{item.name}</p>
                            <p className="text-sm sm:text-base font-semibold text-foreground shrink-0">
                              ${(parseFloat(item.price.replace("$", "")) * item.quantity).toFixed(2)}
                            </p>
                          </div>
                          <p className="text-[10px] sm:text-xs text-muted-foreground">
                            {item.category} · Qty: {item.quantity}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border-t border-border pt-3 sm:pt-4 space-y-2 sm:space-y-3">
                  <div className="flex justify-between text-muted-foreground text-sm">
                    <span>Subtotal</span>
                    <span>${totalPrice.toFixed(2)}</span>
                  </div>
                  {b2g1Discount > 0 && (
                    <div className="flex justify-between text-neon-magenta text-sm">
                      <span>Buy 2 Get 1 Free ({b2g1FreeCount} free)</span>
                      <span>-${b2g1Discount.toFixed(2)}</span>
                    </div>
                  )}
                  {appliedPromos.length > 0 && discountAmount > 0 && (
                    <div className="flex justify-between text-neon-lime text-sm">
                      <span>Discount ({appliedPromos.map((p) => p.code).join(" + ")})</span>
                      <span>-${discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  {appliedPromo && b2g1Discount > 0 && (
                    <div className="text-xs text-neon-magenta bg-muted/50 rounded-sm p-2">
                      Promo code {appliedPromo.code} is paused — Buy 2 Get 1 Free is applied instead and can't be combined.
                    </div>
                  )}
                  
                  <div className="flex justify-between text-muted-foreground text-sm">
                    <span>Shipping</span>
                    <span>{shippingCost === 0 ? "FREE" : `$${shippingCost.toFixed(2)}`}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground text-sm">
                    <span>Tax</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-display text-foreground pt-2 sm:pt-3 border-t border-border">
                    <span>Total</span>
                    <span className="text-neon-cyan text-xl sm:text-2xl">${grandTotal.toFixed(2)}</span>
                  </div>
                  {totalPrice >= 200 ? (
                    <div className="flex items-center gap-2 mt-3 text-neon-lime text-sm">
                      <Truck className="w-4 h-4" />
                      <span>Free standard shipping included!</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 mt-3 text-muted-foreground text-sm">
                      <Truck className="w-4 h-4" />
                      <span>Free shipping on orders $300+</span>
                    </div>
                  )}
                </div>

                {/* Estimated Delivery - compact for mobile */}
                <div className="mt-3 sm:mt-6 pt-3 border-t border-border">
                  <div className="flex items-center justify-between text-xs sm:text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-neon-cyan" />
                      <span>{shippingMethod === "express" ? "Express 2-3 days" : "Standard 5-7 days"}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Same-day before 2PM EST</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Payment Notice Above Place Order — Door Tag */}
      {currentStep === "shipping" && (
        <section className="container px-4 mx-auto pt-4 pb-28 md:pb-24">
          <div className="relative max-w-2xl mx-auto">
            <div
              className="relative rounded-xl p-5 sm:p-6 text-center bg-[#111] border-2 border-neon-lime animate-flash-glow-lime"
            >
              <div className="flex items-center justify-center gap-2 mb-3">
                <AlertTriangle className="w-6 h-6 sm:w-7 sm:h-7 text-neon-cyan" />
                <span className="font-display text-lg sm:text-xl font-black tracking-[0.2em] uppercase text-neon-cyan">
                  Important Payment Notice
                </span>
                <AlertTriangle className="w-6 h-6 sm:w-7 sm:h-7 text-neon-cyan" />
              </div>
              <p
                className="afl-pay-note text-base sm:text-lg font-bold leading-relaxed"
              >
                A secured payment link will be emailed to you shortly after placing your order. Please check Your SPAM / JUNK email.
              </p>
              <p
                className="afl-pay-note mt-3 text-base sm:text-lg font-black"
              >
                Thank you for your continued support 🙏
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Sticky Bottom Payment Bar */}
      {currentStep === "shipping" && (
        <div className="sticky bottom-0 left-0 right-0 bg-[#111]/95 backdrop-blur-md border-t border-border p-3 md:p-4 safe-bottom z-50">
          <div className="container mx-auto flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="font-display text-lg sm:text-xl text-neon-cyan">${grandTotal.toFixed(2)}</p>
            </div>
            <Button
              type="button"
              onClick={() => {
                const form = document.getElementById("shipping-form") as HTMLFormElement | null;
                if (form) {
                  form.requestSubmit();
                  return;
                }
                // Signed-in shopper with saved addresses but none chosen.
                toast({
                  title: "Choose a shipping address",
                  description: "Select one of your saved addresses or add a new one to place your order.",
                  variant: "destructive",
                });
              }}
              variant="hero"
              size="default"
              className="shrink-0 text-xs px-3 sm:px-4"
              disabled={isProcessing}
              aria-label="Place order"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  <span className="sm:hidden">Submitting...</span>
                  <span className="hidden sm:inline">Submitting Order...</span>
                </>
              ) : (
                <>
                  <Mail className="w-4 h-4 mr-2" />
                  <span className="sm:hidden">Place Order</span>
                  <span className="hidden sm:inline">Place Order</span>
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* BA Water Reminder Modal */}
      <Dialog open={showBAWaterModal} onOpenChange={setShowBAWaterModal}>
        <DialogContent className="bg-[#111] border-2 border-neon-cyan/60 max-w-md p-0 overflow-hidden shadow-[0_0_50px_hsl(185_100%_50%_/_0.35)]">
          {/* Urgent header bar */}
          <div className="bg-gradient-to-r from-neon-cyan/20 via-neon-magenta/20 to-neon-cyan/20 border-b border-neon-cyan/40 px-5 py-2.5 flex items-center justify-center gap-2">
            <AlertTriangle className="w-4 h-4 text-neon-magenta animate-pulse" />
            <span className="font-display text-xs tracking-[0.3em] uppercase text-foreground">
              Important Notice
            </span>
            <AlertTriangle className="w-4 h-4 text-neon-magenta animate-pulse" />
          </div>

          <div className="px-6 pt-5 pb-6">
            <DialogHeader>
              <div className="flex items-center justify-center mb-3">
                <div className="relative">
                  <div className="absolute inset-0 rounded-full bg-neon-cyan/30 blur-xl" />
                  <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-neon-cyan/25 to-neon-cyan/5 border border-neon-cyan/50 flex items-center justify-center shadow-[0_0_30px_hsl(185_100%_50%_/_0.4)]">
                    <Droplets className="w-8 h-8 text-neon-cyan" />
                  </div>
                </div>
              </div>
              <DialogTitle className="text-center font-display text-2xl tracking-wider uppercase text-3d-cyan">
                Don&apos;t Forget Your BA Water
              </DialogTitle>
              <DialogDescription className="text-center text-sm text-foreground/80 leading-relaxed pt-1">
                Peptides require <span className="text-neon-cyan font-semibold">bacteriostatic water</span> for proper reconstitution. Using contaminated or old water can{" "}
                <span className="text-neon-magenta font-semibold">compromise your peptides</span>.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-3 mt-5">
            <button
              onClick={handleAddStarterKit}
              className="text-left bg-muted/40 hover:bg-muted/60 rounded-lg p-3 border border-border hover:border-neon-cyan hover:shadow-[0_0_20px_hsl(185_100%_50%_/_0.3)] transition-all"
            >
              <div className="flex items-center gap-3">
                <PinchZoomImage
                  src={getProductImage(999)}
                  alt="Reconstitution BA Water & syringes"
                  containerClassName="afl-zoom-48"
                  loading="eager"
                />

                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground text-sm">Starter Kit — BA Water + Syringes</p>
                  <p className="text-xs text-muted-foreground">Everything you need to reconstitute</p>
                  <p className="text-neon-cyan font-display text-sm mt-0.5">$37.99</p>
                </div>
              </div>
            </button>
            <button
              onClick={handleAddWaterOnly}
              className="text-left bg-muted/40 hover:bg-muted/60 rounded-lg p-3 border border-border hover:border-neon-cyan hover:shadow-[0_0_20px_hsl(185_100%_50%_/_0.3)] transition-all"
            >
              <div className="flex items-center gap-3">
                <PinchZoomImage
                  src={getProductImage(998)}
                  alt="BA Water 10mL"
                  containerClassName="afl-zoom-48"
                  loading="eager"
                />

                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground text-sm">BA Water 10mL Only</p>
                  <p className="text-xs text-muted-foreground">Water only — already have syringes</p>
                  <p className="text-neon-cyan font-display text-sm mt-0.5">$25.00</p>
                </div>
              </div>
            </button>
            <Button variant="ghost" size="sm" onClick={handleDismissBAWater} className="text-muted-foreground hover:text-foreground mt-1">
              <X className="w-4 h-4 mr-2" />
              I already have BA water
            </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
};

export default Checkout;
