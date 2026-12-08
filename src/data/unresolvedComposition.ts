/**
 * Products whose per-milligram value cannot be presented meaningfully.
 *
 * While a slug is listed here the UI must not present a cost-per-mg figure.
 * Prices, variants, SKUs and stock are unaffected.
 */
export const UNRESOLVED_COMPOSITION_SLUGS = new Set<string>([
  // Composition confirmed: 10 mg CJC-1295 (no-DAC / Mod GRF 1-29) + 5 mg
  // Ipamorelin, 15 mg total. A single cost-per-mg figure would average two
  // different compounds, so the column stays off for this blend.
  "cjc-1295-ipamorelin",
]);

export const hasUnresolvedComposition = (slug: string) =>
  UNRESOLVED_COMPOSITION_SLUGS.has(slug);
