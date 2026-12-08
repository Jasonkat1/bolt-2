export interface PromoCode {
  code: string;
  discount: number; // percentage
  description: string;
  minOrder?: number;
}

export const VALID_PROMO_CODES: PromoCode[] = [
  { code: "PEPTIDE10", discount: 10, description: "10% off your order" },
  { code: "RESEARCH20", discount: 20, description: "20% off your order (excludes HGH)" },
  { code: "NEWCUSTOMER", discount: 15, description: "15% off for new customers" },
  { code: "FRIEND10", discount: 10, description: "10% off - Friends discount" },
  { code: "FUEL10", discount: 10, description: "10% off your order" },
  { code: "HEALTH10", discount: 10, description: "10% off your order" },
  { code: "HEALTH15", discount: 15, description: "15% off your order" },
  { code: "FIRST20", discount: 20, description: "20% off your first order (excludes HGH)" },
  { code: "ASH10", discount: 10, description: "10% off your order" },
  { code: "GRANT10", discount: 10, description: "10% off your order" },
  { code: "ALISHA10", discount: 10, description: "10% off your order" },
  { code: "JK30", discount: 30, description: "30% off your order" },
  { code: "JK35", discount: 35, description: "35% off your order" },
  { code: "JK20", discount: 20, description: "20% off your order (excludes HGH)" },
  { code: "AK20", discount: 20, description: "20% off your order (excludes HGH)" },
  { code: "KK20", discount: 20, description: "20% off your order (excludes HGH)" },
  { code: "MARG10", discount: 10, description: "10% off your order" },
  { code: "FIT15", discount: 15, description: "15% off your order" },
  { code: "MD15", discount: 15, description: "15% off your order" },
  { code: "JMK15", discount: 15, description: "15% off your order" },
  { code: "20OFF", discount: 20, description: "20% off your order (excludes HGH)" },
  { code: "30OFF", discount: 30, description: "30% off your order (excludes HGH)" },
  { code: "JMK20", discount: 20, description: "20% off your order (excludes HGH)", minOrder: 600 },
];

export const FIRST_ORDER_ONLY_CODES = new Set(["FIRST20"]);
// All 20% codes discount everything except HGH (owner rule, Nov 14 2026):
// the discount applies to the non-HGH items only, HGH stays full price.
export const HGH_EXCLUDED_CODES = new Set(["RESEARCH20", "FIRST20", "JK20", "AK20", "KK20", "20OFF", "JMK20", "30OFF"]);
export const isHghItemName = (name: string) => /\bhgh\b/i.test(name);
export const GLP60_CODE: PromoCode = { code: "GLP60", discount: 60, description: "60% off Retatrutide & Tirzepatide" };
export const GLP60_MIN_SUBTOTAL = 10000;
export const BULK50_CODE: PromoCode = { code: "BULK50", discount: 50, description: "50% off all peptides (excl. Retatrutide & Tirzepatide)" };
export const BULK50_MIN_SUBTOTAL = 10000;
export const STACKABLE_CODES = new Set([GLP60_CODE.code, BULK50_CODE.code]);
export const PRODUCT_SPECIFIC_CODES: Record<string, string> = {};
