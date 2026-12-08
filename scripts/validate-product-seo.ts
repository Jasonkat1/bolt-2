/**
 * Catalog-wide product-page validation. Runs in predev/prebuild and exits
 * non-zero when any active product would ship a broken or non-compliant
 * /buy/{slug} page.
 */
import { PRODUCT_LANDING_PAGES, SITE_URL, productCanonicalPath } from "../src/data/productLandingRegistry";
import { firstRiskyMatch } from "../src/data/productCopySafety";
import { products } from "../src/data/products";
import { MULTI_VARIANT_BUY_PATHS } from "../src/data/multiVariantBuyPaths";
import { buildProductHeadParts, type SEOProduct } from "../src/components/seo/ProductSEO";

const problems: string[] = [];
const seen = { slug: new Map<string, string[]>(), title: new Map<string, string[]>() };

const track = (m: Map<string, string[]>, key: string, slug: string) =>
  m.set(key.trim().toLowerCase(), [...(m.get(key.trim().toLowerCase()) ?? []), slug]);

const productIds = new Set(products.map((p) => p.id));
const wordCount = (t: string) => t.trim().split(/\s+/).length;

for (const p of PRODUCT_LANDING_PAGES) {
  const at = (msg: string) => problems.push(`${p.slug}: ${msg}`);

  if (!p.slug) at("missing canonical slug");
  track(seen.slug, p.slug, p.slug);

  if (!p.seoTitle) at("missing SEO title");
  else track(seen.title, p.seoTitle, p.slug);

  if (!p.seoDescription) at("missing meta description");

  if (/amino fuel labs \| research peptides/i.test(p.seoTitle)) at("homepage title on product URL");

  if (!p.h1) at("missing H1");

  const heroWords = wordCount(p.heroSummary ?? "");
  if (!p.heroSummary) at("missing server-rendered hero summary");
  else if (heroWords < 40 || heroWords > 90) at(`hero summary is ${heroWords} words (expected 45–75)`);

  if (p.canonicalUrl !== `${SITE_URL}${productCanonicalPath(p.slug)}`) at(`incorrect self-canonical: ${p.canonicalUrl}`);

  if (!(p.price > 0)) at("missing price");
  if (typeof p.inStock !== "boolean") at("missing availability");
  if (!p.sku) at("missing SKU");

  for (const v of p.variants) {
    if (!(v.price > 0)) at(`variant ${v.label} missing price`);
    if (!v.sku) at(`variant ${v.label} missing SKU`);
    if (!productIds.has(v.id)) at(`variant ${v.label} references unknown product id ${v.id}`);
  }

  if (!/^\/coa\/\d+$/.test(p.coaUrl)) at(`invalid COA link: ${p.coaUrl}`);
  else if (!productIds.has(Number(p.coaUrl.split("/")[2]))) at(`COA link points at unknown product: ${p.coaUrl}`);

  if (p.faqs.length < 4) at(`expected at least 4 FAQs, found ${p.faqs.length}`);

  const seoProduct: SEOProduct = {
    id: String(p.id),
    slug: p.slug,
    name: p.displayName,
    shortName: p.shortName,
    purity: p.purity,
    hasThirdPartyCoa: true,
    variants: p.variants.map((variant) => ({
      id: String(variant.id),
      label: variant.label,
      price: variant.price,
      sku: variant.sku,
      inStock: variant.inStock,
    })),
  };
  const schema = buildProductHeadParts(seoProduct).schema as {
    offers?: Record<string, unknown>;
    hasVariant?: { offers?: Record<string, unknown> }[];
  };
  const offers = schema.hasVariant?.map((variant) => variant.offers) ?? [schema.offers];
  for (const offer of offers) {
    if (!offer?.priceValidUntil) at("offer missing priceValidUntil");
    if (!offer?.hasMerchantReturnPolicy) at("offer missing hasMerchantReturnPolicy");
  }

  const copyBlocks: (string | undefined)[] = [
    p.h1,
    p.seoTitle,
    p.seoDescription,
    p.heroSummary,
    p.researchOverview,
    p.mechanism,
    p.longForm?.intro,
    p.longForm?.mechanism,
    p.longForm?.researchSummary,
    p.longForm?.qualityGuarantee,
    p.longForm?.shippingPolicy,
    ...(p.longForm?.whyBuyHere ?? []),
    ...p.faqs.flatMap((f) => [f.q, f.a]),
  ];
  for (const block of copyBlocks) {
    const hit = firstRiskyMatch(block);
    if (hit) at(`disallowed sales-page language "${hit}" in: ${block!.slice(0, 90)}…`);
  }
}

// Multi-strength pages must stay out of the prerender list so ?variant deep
// links render the requested size in the initial HTML.
const expectedMultiVariant = new Set(
  PRODUCT_LANDING_PAGES.filter((p) => p.variants.length > 1).map((p) => `/buy/${p.slug}`),
);
for (const path of expectedMultiVariant) {
  if (!MULTI_VARIANT_BUY_PATHS.has(path)) problems.push(`${path} has multiple strengths but is missing from MULTI_VARIANT_BUY_PATHS`);
}
for (const path of MULTI_VARIANT_BUY_PATHS) {
  if (!expectedMultiVariant.has(path)) problems.push(`${path} is listed in MULTI_VARIANT_BUY_PATHS but no longer has multiple strengths`);
}

for (const [kind, map] of Object.entries(seen)) {
  for (const [value, slugs] of map) {
    if (slugs.length > 1) problems.push(`Duplicate ${kind} "${value.slice(0, 60)}" across ${slugs.join(", ")}`);
  }
}

if (problems.length) {
  console.error(`[product-seo-validate] FAILED (${problems.length} issues):\n` + problems.map((p) => ` - ${p}`).join("\n"));
  process.exit(1);
}
console.log(`[product-seo-validate] OK — ${PRODUCT_LANDING_PAGES.length} product pages validated`);
