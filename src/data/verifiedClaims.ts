/**
 * Central, typed source of truth for public factual claims.
 *
 * Rules enforced here:
 *  - Counts are CALCULATED from the live catalog, never hardcoded.
 *  - A claim only renders when a record exists and is active. There is no
 *    marketing fallback value.
 *  - Anything that cannot be evidenced by an uploaded document or a real
 *    database field is simply absent from this file.
 */
import { productsMinimal } from "@/data/productsMinimal";
import { HIDDEN_PRODUCT_IDS } from "@/data/hiddenProducts";
import { VARIANT_CHILD_IDS } from "@/components/VariantChips";

export type VerifiedClaim = {
  id: string;
  label: string;
  value: string;
  evidenceUrl?: string;
  scope: "site" | "product" | "variant" | "lot";
  productIds?: string[];
  lotIds?: string[];
  verifiedAt: string;
  active: boolean;
};

export type SeoRoute = {
  path: string;
  title: string;
  description: string;
  h1: string;
  canonical: string;
  intent: "commercial" | "category" | "product" | "comparison" | "educational";
  indexable: boolean;
};

export type ProductEvidence = {
  productId: string;
  variantId?: string;
  lotNumber: string;
  coaUrl: string;
  sdsUrl?: string;
  purityPercent?: number;
  identityMethod?: string;
  purityMethod?: string;
  testedAt?: string;
  labName?: string;
};

/** Number of active, purchasable, non-duplicate catalog entries. */
export function activeProductCount(): number {
  return productsMinimal.filter(
    (p) =>
      !HIDDEN_PRODUCT_IDS.has(p.id) &&
      !VARIANT_CHILD_IDS.has(p.id) &&
      p.inStock !== false
  ).length;
}

/** Site-wide claims that can be evidenced by documentation we actually hold. */
export const SITE_CLAIMS: VerifiedClaim[] = [
  {
    id: "coa-per-lot",
    label: "Documentation",
    value: "Lot-matched Certificate of Analysis for every listed research compound",
    evidenceUrl: "/coa",
    scope: "site",
    verifiedAt: "2026-09-10",
    active: true,
  },
  {
    id: "purity-method",
    label: "Purity method",
    value: "Reversed-phase HPLC purity reported on each Certificate of Analysis",
    evidenceUrl: "/quality-testing",
    scope: "site",
    verifiedAt: "2026-09-10",
    active: true,
  },
  {
    id: "ms-method",
    label: "Mass-spectrometry method",
    value: "ESI-MS purity reported on each Certificate of Analysis",
    evidenceUrl: "/quality-testing",
    scope: "site",
    verifiedAt: "2026-09-10",
    active: true,
  },
  {
    id: "endotoxin-method",
    label: "Endotoxin method",
    value: "LAL endotoxin result reported on each Certificate of Analysis",
    evidenceUrl: "/quality-testing",
    scope: "site",
    verifiedAt: "2026-09-20",
    active: true,
  },
  {
    id: "research-use",
    label: "Intended use",
    value: "Laboratory research use only",
    scope: "site",
    verifiedAt: "2026-09-10",
    active: true,
  },
];

export const activeSiteClaims = () => SITE_CLAIMS.filter((c) => c.active);

/**
 * Claims deliberately WITHHELD until documentation exists.
 * Kept in code so nobody re-adds them by accident.
 */
export const WITHHELD_CLAIMS = [
  "ISO 9001 accreditation for Amino Fuel Labs itself (the testing laboratory's own ISO/IEC 17025 status is stated on the lot COA)",
  "cGMP compliance",
  "cleanroom classification",
  "cumulative order counts (e.g. 10K+/20K+ orders)",
  "aggregate review counts or star ratings not rendered from real reviews",
] as const;
