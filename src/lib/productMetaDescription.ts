/**
 * Approved meta description template for catalog product pages.
 * Keys for overrides are catalog short names (`shortName`).
 */
const META_DESCRIPTION_OVERRIDES: Record<string, string> = {};

export function buildProductMetaDescription(productName: string): string {
  return (
    META_DESCRIPTION_OVERRIDES[productName] ??
    `${productName} — research-grade peptide, third-party tested with COA available (99%+ purity). For laboratory research use only. Fast USA shipping.`
  );
}
