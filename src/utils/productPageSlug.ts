/**
 * Maps a catalog product id to its dedicated buy page at /buy/:slug.
 * Every peptide product in the catalog has exactly one canonical buy page.
 * Non-peptide supplies (bacteriostatic water, syringe kits) have none.
 */
const PRODUCT_PAGE_SLUGS: Record<number, string> = {
  1: "bpc-157",
  2: "tb-500",
  4: "pt-141",
  7: "aod-9604",
  9: "aicar",
  10: "ghk-cu",
  11: "mots-c",
  12: "retatrutide",
  13: "retatrutide",
  14: "5-amino-1mq",
  15: "tirzepatide",
  17: "cjc-1295-ipamorelin",
  18: "selank",
  19: "semax",
  20: "nad-plus",
  21: "kpv",
  22: "epithalon",
  23: "vip",
  24: "thymalin",
  25: "thymosin-alpha-1",
  26: "ll-37",
  27: "ss-31",
  28: "melanotan-1",
  29: "melanotan-2",
  31: "ara-290",
  32: "tesamorelin",
  33: "hgh",
  34: "slu-pp-322",
  35: "hcg",
  36: "hmg",
  37: "mots-c",
  40: "kisspeptin",
  41: "testagen",
  42: "dihexa",
  43: "pnc-27",
  44: "epithalon",
  45: "vilon",
  46: "5-amino-1mq",
  47: "fox04-dri",
  100: "dsip",
};

export function getProductPageSlug(productId: number): string | undefined {
  return PRODUCT_PAGE_SLUGS[productId];
}

export function getProductPagePath(productId: number): string | undefined {
  const slug = getProductPageSlug(productId);
  return slug ? `/peptides/${slug}` : undefined;
}

export { PRODUCT_PAGE_SLUGS };
