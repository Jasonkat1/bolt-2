/**
 * Central redirect configuration for the /buy/:slug landing-page system.
 *
 * Every legacy product URL points DIRECTLY at its final /buy/:slug destination
 * (single hop, no chains, no loops). Cart, checkout, account, COA and blog
 * URLs are never redirected.
 */
import { PRODUCT_LANDING_SLUGS, productCanonicalPath, productLandingMap } from "@/data/productLandingRegistry";
import { productLinkRedirects } from "@/data/productLinks";


/** Legacy slug spellings that map onto a canonical landing slug. */
const SLUG_ALIASES: Record<string, string> = {
  "foxo4-dri": "fox04-dri",
  nad: "nad-plus",
  "nad+": "nad-plus",
  epitalon: "epithalon",
  "slu-pp-332": "slu-pp-322",
  melanotan: "melanotan-2",
  "cjc-1295": "cjc-1295-ipamorelin",
  ipamorelin: "cjc-1295-ipamorelin",
  "cjc-ipamorelin": "cjc-1295-ipamorelin",
  bremelanotide: "pt-141",
};

function buildRedirects(): Record<string, string> {
  const map: Record<string, string> = {};

  // Generated legacy paths from the canonical product-link directory.
  for (const [from, to] of Object.entries(productLinkRedirects)) {
    map[from] = to;
  }

  for (const slug of PRODUCT_LANDING_SLUGS) {
    // Legacy-ranked addresses keep their /peptides/:slug URL, so every other
    // legacy pattern lands there instead of on /buy/:slug.
    const dest = productCanonicalPath(slug);
    map[`/peptides/${slug}`] = dest;
    map[`/${slug}-research-peptide`] = dest;
    map[`/product/${slug}`] = dest;
    map[`/products/${slug}`] = dest;
    map[`/buy-${slug}`] = dest;
  }


  for (const [alias, canonical] of Object.entries(SLUG_ALIASES)) {
    if (!productLandingMap.has(canonical)) continue;
    const dest = productCanonicalPath(canonical);
    map[`/peptides/${alias}`] = dest;
    map[`/buy/${alias}`] = dest;
    map[`/${alias}-research-peptide`] = dest;
    map[`/product/${alias}`] = dest;
    map[`/products/${alias}`] = dest;
    map[`/buy-${alias}`] = dest;
  }

  return map;
}

export const PRODUCT_REDIRECTS: Record<string, string> = buildRedirects();

/**
 * Resolve a legacy product slug (from /product/:slug, /products/:slug or an
 * unknown /peptides/:slug) straight to its canonical /peptides/ URL, so legacy
 * patterns never chain through /buy/. Returns undefined when the slug is not a
 * known product or alias.
 */
export function resolveLegacyProductPath(slug: string): string | undefined {
  const clean = (slug ?? "").replace(/^\/+|\/+$/g, "").toLowerCase();
  if (!clean) return undefined;
  if (productLandingMap.has(clean)) return productCanonicalPath(clean);
  const aliased = SLUG_ALIASES[clean];
  if (aliased && productLandingMap.has(aliased)) return productCanonicalPath(aliased);
  return undefined;
}

/** Resolve a path to its final destination, or undefined when it is canonical. */
export function resolveProductRedirect(pathname: string): string | undefined {
  const clean = pathname.replace(/\/+$/, "").toLowerCase() || "/";
  const dest = PRODUCT_REDIRECTS[clean];
  if (!dest || dest === clean) return undefined;
  // Guard against chains: destinations must never themselves be redirect sources.
  return PRODUCT_REDIRECTS[dest] && PRODUCT_REDIRECTS[dest] !== dest ? undefined : dest;
}
