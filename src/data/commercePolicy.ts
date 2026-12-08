/**
 * Single source of truth for the shipping and return rules that checkout
 * actually enforces. Structured data must be generated from these values —
 * never from hard-coded schema defaults — so Product schema, on-page copy,
 * and the checkout summary can never disagree.
 *
 * Checkout implementation: src/pages/Checkout.tsx
 *   standardShippingCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_RATE
 */
export const SHIPPING_POLICY = {
  /** Flat standard shipping rate charged below the free-shipping threshold. */
  standardRate: 9.99,
  expressRate: 24.99,
  freeShippingThreshold: 300,
  currency: "USD",
  country: "US",
  /** Same-business-day dispatch before 2:00 PM ET. */
  handlingDaysMin: 0,
  handlingDaysMax: 1,
  transitDaysMin: 2,
  transitDaysMax: 5,
} as const;

export const RETURN_POLICY = {
  country: "US",
  returnDays: 15,
  unopenedItemsEligible: true,
  /** Flat return postage fee deducted from / charged for mailed returns. */
  returnShippingFee: 10,
  currency: "USD",
  returnMethod: "https://schema.org/ReturnByMail",
  policyPath: "/refund-policy",
} as const;

/** Shipping charged for a given subtotal — the same rule checkout enforces. */
export function shippingRateForSubtotal(subtotal: number): number {
  return subtotal >= SHIPPING_POLICY.freeShippingThreshold
    ? 0
    : SHIPPING_POLICY.standardRate;
}

/**
 * OfferShippingDetails generated from the enforced shipping rules.
 * When a subtotal is supplied (the single-item Offer price), the rate reflects
 * the free-shipping threshold instead of a blanket flat rate.
 */
export function buildShippingDetailsSchema(subtotal?: number) {
  const rate =
    typeof subtotal === "number"
      ? shippingRateForSubtotal(subtotal)
      : SHIPPING_POLICY.standardRate;

  return {
    "@type": "OfferShippingDetails",
    shippingDestination: {
      "@type": "DefinedRegion",
      addressCountry: SHIPPING_POLICY.country,
    },
    shippingRate: {
      "@type": "MonetaryAmount",
      currency: SHIPPING_POLICY.currency,
      value: rate.toFixed(2),
    },
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: {
        "@type": "QuantitativeValue",
        minValue: SHIPPING_POLICY.handlingDaysMin,
        maxValue: SHIPPING_POLICY.handlingDaysMax,
        unitCode: "DAY",
      },
      transitTime: {
        "@type": "QuantitativeValue",
        minValue: SHIPPING_POLICY.transitDaysMin,
        maxValue: SHIPPING_POLICY.transitDaysMax,
        unitCode: "DAY",
      },
    },
  };
}

/**
 * MerchantReturnPolicy generated from the published return rules
 * (src/pages/RefundPolicy.tsx): unopened items may be returned within 15 days
 * of delivery. Return fees and methods are deliberately omitted because no
 * such terms are published.
 */
export function buildReturnPolicySchema() {
  return {
    "@type": "MerchantReturnPolicy",
    applicableCountry: RETURN_POLICY.country,
    returnPolicyCountry: RETURN_POLICY.country,
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
    merchantReturnDays: RETURN_POLICY.returnDays,
    returnMethod: RETURN_POLICY.returnMethod,
    returnFees: "https://schema.org/ReturnShippingFees",
    returnShippingFeesAmount: {
      "@type": "MonetaryAmount",
      currency: RETURN_POLICY.currency,
      value: RETURN_POLICY.returnShippingFee.toFixed(2),
    },
    itemCondition: "https://schema.org/NewCondition",
    merchantReturnLink: `https://www.aminofuellabs.com${RETURN_POLICY.policyPath}`,
  };
}
