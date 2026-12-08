/**
 * Single, typed source of truth for sitewide factual statements.
 *
 * Only owner-verified facts belong here. Do NOT add addresses, customer
 * counts, years-in-business claims, staff credentials, laboratory
 * accreditations or fulfillment promises unless the owner verifies them.
 * Counts (products, categories), prices, stock and the current year are
 * always calculated dynamically from the product registry — never hardcoded.
 */
export const SITE_FACTS = {
  legalName: "Amino Fuel Labs",
  canonicalOrigin: "https://www.aminofuellabs.com",
  supportEmail: "info@aminofuellabs.com",
  supportPhone: "347-921-4436",
  freeShippingThresholdUSD: 300,
  researchUseOnly: true,
} as const;

export const RESEARCH_USE_DISCLAIMER =
  "All products are supplied for laboratory research use only, and not for diagnostic or therapeutic application.";

/** Current year, generated at render time — never hardcoded in copy. */
export const currentYear = () => new Date().getFullYear();

/** Absolute URL on the canonical origin. */
export const absoluteUrl = (path: string) =>
  path.startsWith("http") ? path : `${SITE_FACTS.canonicalOrigin}${path}`;
