import { PRODUCT_PAGE_SLUGS } from "@/utils/productPageSlug";

/** Catalog products whose canonical page is /peptides/:slug. */
const CATALOG_SLUGS = new Set(Object.values(PRODUCT_PAGE_SLUGS));

/**
 * Internal links written as /buy/<catalog-slug> point at the canonical
 * /peptides/<slug> page instead (the /buy/ alias still serves 200).
 * Editorial-only /buy/ guides and every other path are returned unchanged.
 */
export function canonicalProductHref(path: string): string {
  const m = /^\/buy\/([a-z0-9-]+)\/?(?=$|[?#])(.*)$/.exec(path);
  if (!m || !CATALOG_SLUGS.has(m[1])) return path;
  return `/peptides/${m[1]}${m[2]}`;
}
