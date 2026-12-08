/**
 * Product landing pages that offer more than one strength.
 *
 * Prerendered HTML is served for every query string on a path, so a
 * "?variant=" deep link to one of these pages would show the default size in
 * the initial HTML. They are rendered per request instead (see vite.config.ts)
 * and still edge-cached for query-less requests (see src/server.ts).
 *
 * Kept in sync with productLandingRegistry by scripts/validate-product-seo.ts.
 */
export const MULTI_VARIANT_BUY_PATHS = new Set<string>([
  "/buy/5-amino-1mq",
  "/buy/epithalon",
  "/buy/mots-c",
  "/buy/retatrutide",
  "/buy/tirzepatide",
]);
