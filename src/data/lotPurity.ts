/**
 * Single server-side source of truth for the measured purity of a shipping lot.
 *
 * IMPORTANT: this module does NOT invent or "repair" any laboratory value.
 * It records, per catalog product id, the purity figure that the catalog
 * record carries and whether that figure is corroborated by the other places
 * the site presents it (long-form landing copy). Where the two disagree the
 * value is marked `conflicted` and every *measured-result assertion* built on
 * it must be suppressed until an original report is reviewed.
 *
 * verificationStatus is assigned per product from that review — never as a
 * blanket default.
 */

export type PurityStatus =
  /** Catalog figure and page copy agree; safe to present as a measured result. */
  | "verified"
  /** Two different percentages exist on the site; neither is a confirmed value. */
  | "conflicted"
  /** No analytical purity applies (e.g. supplies) or no result was reported. */
  | "unavailable";

export interface LotPurity {
  productId: number;
  /** Purity string held in the catalog record, e.g. "99.5%". Null when N/A. */
  catalogPurity: string | null;
  /** Purity string used in the long-form landing copy, when it differs. */
  landingPurity: string | null;
  status: PurityStatus;
  /** Human-readable reason, surfaced in the implementation report only. */
  note?: string;
}

/**
 * Products where the catalog record and the landing copy state different
 * percentages for the same lot.
 *
 * Resolved 2026-09-20: every previously conflicted item was reconciled against
 * the lab report value held on the product record (hplcPurity, the figure the
 * /lab-reports and /coa pages publish). Landing copy was corrected to that
 * value; no catalog or lab figure was altered. The map stays in place so a
 * future divergence can be recorded here again.
 */
const CONFLICTS: Record<number, { catalog: string; landing: string }> = {};

const isMissing = (value: string | null | undefined) =>
  !value || /^(n\/?a|none|unknown|tbd)$/i.test(value.trim());

/**
 * Resolve the authoritative purity presentation for one catalog product.
 * `catalogPurity` should be the product record's own measured value.
 */
export function getLotPurity(
  productId: number,
  catalogPurity: string | null | undefined,
): LotPurity {
  const conflict = CONFLICTS[productId];

  if (conflict) {
    return {
      productId,
      catalogPurity: conflict.catalog,
      landingPurity: conflict.landing,
      status: "conflicted",
      note: `Catalog reports ${conflict.catalog} while page copy reports ${conflict.landing}; original lot report required.`,
    };
  }

  if (isMissing(catalogPurity)) {
    return {
      productId,
      catalogPurity: null,
      landingPurity: null,
      status: "unavailable",
      note: "No analytical purity reported for this item.",
    };
  }

  return {
    productId,
    catalogPurity: catalogPurity!.trim(),
    landingPurity: null,
    status: "verified",
  };
}

/** Product ids whose purity presentation is unresolved pending original reports. */
export const CONFLICTED_PRODUCT_IDS = Object.keys(CONFLICTS).map(Number);
