/**
 * Canonical product-link directory — DERIVED, never hand-maintained.
 *
 * Source of truth: src/data/productLandingRegistry.ts (which itself derives from
 * the real catalog in src/data/products.ts). This module only adds:
 *   - a research-category taxonomy for grouping/navigation
 *   - legacy path aliases for 301 redirects
 *   - duplicate validation (ids, names, slugs, hrefs, legacy paths)
 *
 * Canonical product URL format: /buy/:slug  (one URL per product; vial sizes
 * remain variants on that single page — never separate URLs).
 */
import {
  PRODUCT_LANDING_PAGES,
  SITE_URL,
} from "@/data/productLandingRegistry";
import { HIDDEN_PRODUCT_SLUGS } from "@/data/hiddenProducts";

export type ProductCategory =
  | "metabolic"
  | "recovery"
  | "growth-hormone-research"
  | "cosmetic"
  | "longevity"
  | "neuropeptide"
  | "immune"
  | "reproductive"
  | "cellular-research";

export interface ProductLinkRecord {
  id: number;
  name: string;
  slug: string;
  category: ProductCategory;
  href: string;
  legacyPaths: string[];
  aliases: string[];
}

/** Canonical base path for product pages (matches the indexed /buy/:slug URLs). */
export const PRODUCT_BASE_PATH = "/buy";

export const categoryLabels: Record<ProductCategory, string> = {
  metabolic: "Metabolic Research",
  recovery: "Recovery Research",
  "growth-hormone-research": "Growth-Factor Research",
  cosmetic: "Cosmetic Peptide Research",
  longevity: "Longevity Research",
  neuropeptide: "Neuropeptide Research",
  immune: "Immune Research",
  reproductive: "Reproductive Research",
  "cellular-research": "Cellular Research",
};

/** Research category per canonical slug (all 35 catalog products). */
const CATEGORY_BY_SLUG: Record<string, ProductCategory> = {
  retatrutide: "metabolic",
  tirzepatide: "metabolic",
  "aod-9604": "metabolic",
  "5-amino-1mq": "metabolic",
  "slu-pp-322": "metabolic",
  aicar: "cellular-research",
  "bpc-157": "recovery",
  "tb-500": "recovery",
  "ara-290": "recovery",
  "cjc-1295-ipamorelin": "growth-hormone-research",
  tesamorelin: "growth-hormone-research",
  hgh: "growth-hormone-research",
  "ghk-cu": "cosmetic",
  "melanotan-1": "cosmetic",
  "melanotan-2": "cosmetic",
  "nad-plus": "longevity",
  "mots-c": "longevity",
  epithalon: "longevity",
  thymalin: "longevity",
  vilon: "longevity",
  testagen: "longevity",
  "ss-31": "longevity",
  semax: "neuropeptide",
  selank: "neuropeptide",
  dsip: "neuropeptide",
  dihexa: "neuropeptide",
  "thymosin-alpha-1": "immune",
  "ll-37": "immune",
  kpv: "immune",
  vip: "immune",
  kisspeptin: "reproductive",
  hcg: "reproductive",
  hmg: "reproductive",
  "pt-141": "reproductive",
  "pnc-27": "cellular-research",
};

/** Extra legacy spellings that are not covered by the generated patterns. */
const EXTRA_LEGACY_PATHS: Record<string, string[]> = {
  "slu-pp-322": ["/slu-pp-332", "/slu-pp-332-research-peptide"],
  "nad-plus": ["/nad-research-peptide", "/peptides/nad"],
  epithalon: ["/epitalon-research-peptide"],
  "cjc-1295-ipamorelin": ["/cjc-ipamorelin-research-peptide"],
  "pt-141": ["/bremelanotide-research-peptide"],
  "melanotan-1": ["/melanotan-i-research-peptide"],
  "melanotan-2": ["/melanotan-ii-research-peptide"],
  "thymosin-alpha-1": ["/ta-1-research-peptide"],
  kisspeptin: ["/kisspeptin-10-research-peptide"],
};

const ALIASES: Record<string, string[]> = {
  retatrutide: ["Reta"],
  tirzepatide: ["Trizepatide"],
  "slu-pp-322": ["SLU-PP-332"],
  "nad-plus": ["NAD", "Nicotinamide Adenine Dinucleotide"],
  epithalon: ["Epitalon"],
  "pt-141": ["Bremelanotide"],
  "ghk-cu": ["GHK Copper"],
  dsip: ["Delta Sleep-Inducing Peptide"],
  vip: ["Vasoactive Intestinal Peptide"],
  hcg: ["Human Chorionic Gonadotropin"],
  hmg: ["Human Menopausal Gonadotropin"],
  "thymosin-alpha-1": ["TA-1", "Thymosin Alpha 1"],
  "melanotan-1": ["Melanotan I", "Melanotan-I"],
  "melanotan-2": ["Melanotan II", "Melanotan-II"],
  kisspeptin: ["Kisspeptin-10"],
  "ss-31": ["Elamipretide"],
};

function normalizePath(path: string): string {
  const trimmed = path.trim().toLowerCase().replace(/^\/+|\/+$/g, "");
  return trimmed ? `/${trimmed}` : "/";
}

function buildLegacyPaths(slug: string): string[] {
  const generated = [
    `/${slug}-research-peptide`,
    `/peptides/${slug}`,
    `/product/${slug}`,
    `/products/${slug}`,
    `/buy-${slug}`,
    ...(EXTRA_LEGACY_PATHS[slug] ?? []),
  ].map(normalizePath);
  return Array.from(new Set(generated));
}

export const productLinks: ProductLinkRecord[] = PRODUCT_LANDING_PAGES.filter(
  (entry) =>
    entry.isIndexable &&
    entry.landingPageEnabled &&
    !HIDDEN_PRODUCT_SLUGS.has(entry.slug)
).map((entry) => ({
  id: entry.id,
  name: entry.shortName,
  slug: entry.slug,
  category: CATEGORY_BY_SLUG[entry.slug] ?? "cellular-research",
  href: new URL(entry.canonicalUrl).pathname,
  legacyPaths: buildLegacyPaths(entry.slug).filter(p => p !== new URL(entry.canonicalUrl).pathname),
  aliases: ALIASES[entry.slug] ?? [],
}));

/* ==================================================
   DUPLICATE VALIDATION
   ================================================== */

export function validateProductLinks(products: ProductLinkRecord[]): string[] {
  const errors: string[] = [];
  const ids = new Set<number>();
  const names = new Set<string>();
  const slugs = new Set<string>();
  const hrefs = new Set<string>();
  const legacyPaths = new Set<string>();
  const canonicalPaths = new Set(products.map((p) => p.href));

  for (const product of products) {
    const normalizedName = product.name.trim().toLowerCase();

    if (ids.has(product.id)) errors.push(`Duplicate product ID: ${product.id}`);
    if (names.has(normalizedName))
      errors.push(`Duplicate product name: ${product.name}`);
    if (slugs.has(product.slug))
      errors.push(`Duplicate product slug: ${product.slug}`);
    if (hrefs.has(product.href))
      errors.push(`Duplicate product URL: ${product.href}`);

    ids.add(product.id);
    names.add(normalizedName);
    slugs.add(product.slug);
    hrefs.add(product.href);

    for (const legacyPath of product.legacyPaths) {
      const normalized = normalizePath(legacyPath);
      if (legacyPaths.has(normalized))
        errors.push(`Duplicate legacy route: ${legacyPath}`);
      if (canonicalPaths.has(normalized))
        errors.push(`Legacy route collides with a canonical URL: ${legacyPath}`);
      legacyPaths.add(normalized);
    }
  }

  return errors;
}

const validationErrors = validateProductLinks(productLinks);
if (validationErrors.length && import.meta.env?.DEV) {
  // eslint-disable-next-line no-console
  console.error("[productLinks] validation failed:\n" + validationErrors.join("\n"));
}

/* ==================================================
   LOOKUP HELPERS
   ================================================== */

export const productLinkBySlug = new Map(
  productLinks.map((product) => [product.slug, product])
);

export const productLinkByHref = new Map(
  productLinks.map((product) => [product.href, product])
);

export function getProductLinkBySlug(slug?: string): ProductLinkRecord | undefined {
  if (!slug) return undefined;
  return productLinkBySlug.get(slug.trim().toLowerCase().replace(/^\/+|\/+$/g, ""));
}

export function getProductsByCategory(category: ProductCategory): ProductLinkRecord[] {
  return productLinks.filter((product) => product.category === category);
}

export function getRelatedProductLinks(currentSlug: string, limit = 4): ProductLinkRecord[] {
  const current = getProductLinkBySlug(currentSlug);
  if (!current) return [];
  return productLinks
    .filter((p) => p.slug !== current.slug && p.category === current.category)
    .slice(0, limit);
}

export const productCategories = Array.from(
  new Set(productLinks.map((p) => p.category))
) as ProductCategory[];

/* ==================================================
   LEGACY REDIRECT MAP + SITEMAP URLS
   ================================================== */

export const productLinkRedirects: Record<string, string> = productLinks.reduce(
  (map, product) => {
    for (const legacyPath of product.legacyPaths) {
      map[normalizePath(legacyPath)] = product.href;
    }
    return map;
  },
  {} as Record<string, string>
);

export const productSitemapUrls = productLinks.map((product) => ({
  loc: `${SITE_URL}${product.href}`,
  changefreq: "weekly",
  priority: 0.9,
}));
