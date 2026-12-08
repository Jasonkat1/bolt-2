/**
 * Products hidden from all customer-facing listings, directories and footers.
 *
 * Hidden products are not removed from the catalog data — their existing
 * canonical pages stay reachable (and indexed) so search rankings are not lost.
 * They simply never appear in any browsing surface.
 */
export const HIDDEN_PRODUCT_IDS = new Set<number>([
]);

export const HIDDEN_PRODUCT_SLUGS = new Set<string>([
]);

export const isHiddenProductId = (id: number) => HIDDEN_PRODUCT_IDS.has(id);
export const isHiddenProductSlug = (slug: string) => HIDDEN_PRODUCT_SLUGS.has(slug);
