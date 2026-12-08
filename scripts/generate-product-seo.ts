/**
 * Build-time bridge between the React product registry and sitemap/SEO data.
 *
 * Runs with tsx (alias-aware) during predev + prebuild and writes
 *   scripts/generated/product-seo.json
 * This keeps one product source of truth (src/data/products.ts ->
 * productLandingRegistry) instead of a second hand-maintained metadata table.
 *
 * It also copies each product's primary image to a descriptive, crawlable
 * public path (/images/<slug>-research-peptide.webp) and records real
 * intrinsic width/height so product pages ship stable image dimensions.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from "fs";
import { resolve } from "path";
import sharp from "sharp";
import {
  PRODUCT_LANDING_PAGES,
  EXCLUDED_PRODUCTS,
  getRelatedLandingPages,
  SITE_URL,
  type ProductLandingEntry,
} from "../src/data/productLandingRegistry";

const ROOT = resolve(import.meta.dirname ?? ".", "..");
const OUT_DIR = resolve(ROOT, "scripts/generated");
const PUBLIC_IMAGES = resolve(ROOT, "public/images");
const ASSET_EXTS = [".webp", ".png", ".jpeg", ".jpg"];

export interface ProductSeoImage {
  url: string;
  alt: string;
  width: number;
  height: number;
}

export interface ProductSeoRecord {
  id: number;
  slug: string;
  shortName: string;
  displayName: string;
  h1: string;
  canonicalUrl: string;
  path: string;
  seoTitle: string;
  seoDescription: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  heroSummary: string;
  researchOverview: string;
  technicalOverview: string;
  testingSummary: string;
  storageSummary: string;
  packageContents: string;
  classification: string;
  researchArea: string;
  category: string;
  purity: string;
  form: string;
  price: number;
  priceLabel: string;
  inStock: boolean;
  sku: string;
  coaUrl: string;
  isIndexable: boolean;
  molecularFormula?: string;
  molecularWeight?: string;
  sequence?: string;
  batchNumber?: string;
  testDate?: string;
  applications: string[];
  faqs: { q: string; a: string }[];
  variants: ProductLandingEntry["variants"];
  related: { slug: string; shortName: string; path: string; researchArea: string; reason: string }[];
  image: ProductSeoImage;
}

const sentence = (text: string) => (text.trim().endsWith(".") ? text.trim() : `${text.trim()}.`);

function findAsset(slug: string, shortName: string): string | null {
  const candidates = [slug, slug.replace(/-plus$/, "-plus"), shortName.toLowerCase().replace(/[^a-z0-9]+/g, "-")];
  for (const base of candidates) {
    for (const ext of ASSET_EXTS) {
      const p = resolve(ROOT, `src/assets/${base}${ext}`);
      if (existsSync(p)) return p;
    }
  }
  return null;
}

async function buildImage(entry: ProductLandingEntry): Promise<ProductSeoImage> {
  const source = findAsset(entry.slug, entry.shortName);
  const fallback = resolve(ROOT, "src/assets/product-image.jpeg");
  const src = source ?? fallback;
  const ext = src.slice(src.lastIndexOf("."));
  const fileName = `${entry.slug}-research-peptide${ext}`;
  const dest = resolve(PUBLIC_IMAGES, fileName);
  mkdirSync(PUBLIC_IMAGES, { recursive: true });
  if (!existsSync(dest) || readFileSync(src).length !== readFileSync(dest).length) {
    copyFileSync(src, dest);
  }
  let width = 900;
  let height = 900;
  try {
    const meta = await sharp(dest).metadata();
    width = meta.width ?? width;
    height = meta.height ?? height;
  } catch {
    /* keep defaults */
  }
  const strength = entry.variants[0]?.label && entry.variants[0].label !== "Single vial"
    ? ` ${entry.variants[0].label}`
    : "";
  return {
    url: `/images/${fileName}`,
    alt: `${entry.shortName}${strength} research peptide vial from Amino Fuel Labs`,
    width,
    height,
  };
}

/** Product-specific hero summary (~40-80 words) built from real catalog fields. */
function heroSummary(e: ProductLandingEntry): string {
  const strengths = e.variants.length > 1
    ? `${e.variants.length} research strengths (${e.variants.map((v) => v.label).join(", ")})`
    : `a single ${e.form.toLowerCase()} configuration`;
  const focus = e.applications.slice(0, 3).join(", ").toLowerCase();
  return sentence(
    `${e.shortName} is a ${e.classification.toLowerCase()} supplied by Amino Fuel Labs for laboratory research in ${focus}. ` +
      `This listing covers ${strengths}, each released against a batch-specific third-party Certificate of Analysis reporting ${e.purity} purity by reversed-phase HPLC. ` +
      `Vials ship from our US facility with lot documentation matching the exact batch you receive. Research use only`
  );
}

function technicalOverview(e: ProductLandingEntry): string {
  const specs: string[] = [];
  if (e.molecularFormula) specs.push(`Molecular formula ${e.molecularFormula}`);
  if (e.molecularWeight) specs.push(`molecular weight ${e.molecularWeight}`);
  if (e.sequence) specs.push(`sequence ${e.sequence}`);
  const specLine = specs.length ? `${specs.join(", ")}. ` : "";
  const mech = e.mechanism ? `${sentence(e.mechanism)} ` : "";
  return sentence(
    `${specLine}${mech}${e.shortName} is supplied as ${e.form.toLowerCase()} and is classified in our catalog under ${e.classification.toLowerCase()} for ${e.researchArea.toLowerCase()} work. ` +
      `Recorded research categories for this compound include ${e.applications.slice(0, 4).join(", ").toLowerCase()}. ` +
      `Handling notes: store at ${e.storage.toLowerCase()}, protect the vial from light, and avoid repeated freeze–thaw cycles once reconstituted. ` +
      `Amino Fuel Labs publishes no dosing protocol for ${e.shortName}: the compound is distributed for in-vitro and preclinical laboratory research only and is not intended for human or veterinary use`
  );
}

function testingSummary(e: ProductLandingEntry): string {
  const batch = e.batchNumber ? ` Lot ${e.batchNumber}` : " The current lot";
  const dated = e.testDate ? ` (tested ${e.testDate})` : "";
  return sentence(
    `${batch}${dated} of ${e.shortName} was assayed by an independent laboratory using reversed-phase HPLC for purity and mass spectrometry for identity confirmation, returning ${e.purity} purity. ` +
      `The Certificate of Analysis shipped in the box matches the lot number printed on the vial`
  );
}

function relatedReason(current: ProductLandingEntry, other: ProductLandingEntry): string {
  return current.researchArea === other.researchArea
    ? `Also studied in ${other.researchArea.toLowerCase()} research models`
    : `Frequently referenced alongside ${current.shortName} in ${other.researchArea.toLowerCase()} literature`;
}

async function main() {
  const records: ProductSeoRecord[] = [];
  for (const e of PRODUCT_LANDING_PAGES) {
    records.push({
      id: e.id,
      slug: e.slug,
      shortName: e.shortName,
      displayName: e.displayName,
      h1: e.h1,
      canonicalUrl: e.canonicalUrl,
      path: `/buy/${e.slug}`,
      seoTitle: e.seoTitle,
      seoDescription: e.seoDescription,
      primaryKeyword: `${e.shortName.toLowerCase()} research peptide`,
      secondaryKeywords: e.secondaryKeywords,
      heroSummary: heroSummary(e),
      researchOverview: sentence(e.researchOverview),
      technicalOverview: technicalOverview(e),
      testingSummary: testingSummary(e),
      storageSummary: e.storage,
      packageContents: e.packageContents,
      classification: e.classification,
      researchArea: e.researchArea,
      category: e.category,
      purity: e.purity,
      form: e.form,
      price: e.price,
      priceLabel: e.priceLabel,
      inStock: e.inStock,
      sku: e.sku,
      coaUrl: e.coaUrl,
      isIndexable: e.isIndexable && e.landingPageEnabled,
      molecularFormula: e.molecularFormula,
      molecularWeight: e.molecularWeight,
      sequence: e.sequence,
      batchNumber: e.batchNumber,
      testDate: e.testDate,
      applications: e.applications,
      faqs: e.faqs,
      variants: e.variants,
      related: getRelatedLandingPages(e.slug, 4).map((r) => ({
        slug: r.slug,
        shortName: r.shortName,
        path: `/buy/${r.slug}`,
        researchArea: r.researchArea,
        reason: relatedReason(e, r),
      })),
      image: await buildImage(e),
    });
  }

  mkdirSync(OUT_DIR, { recursive: true });
  const payload = {
    generatedAt: new Date().toISOString(),
    siteUrl: SITE_URL,
    products: records,
    excluded: EXCLUDED_PRODUCTS,
  };
  writeFileSync(resolve(OUT_DIR, "product-seo.json"), `${JSON.stringify(payload, null, 2)}\n`);

  // Fail fast on duplicate slugs / titles / H1s before anything is built.
  const problems: string[] = [];
  const seen = new Map<string, string[]>();
  const track = (key: string, label: string, slug: string) => {
    const k = `${key}::${label.trim().toLowerCase()}`;
    seen.set(k, [...(seen.get(k) ?? []), slug]);
  };
  for (const r of records) {
    track("slug", r.slug, r.slug);
    track("canonical", r.canonicalUrl, r.slug);
    track("title", r.seoTitle, r.slug);
    track("h1", r.h1, r.slug);
    track("overview", r.researchOverview, r.slug);
    if (!r.h1 || !r.seoTitle || !r.seoDescription) problems.push(`${r.slug}: missing title/description/H1`);
  }
  for (const [key, slugs] of seen) {
    if (slugs.length > 1) problems.push(`Duplicate ${key.split("::")[0]} across ${slugs.join(", ")}`);
  }
  if (problems.length) {
    console.error("[product-seo] FAILED:\n" + problems.map((p) => ` - ${p}`).join("\n"));
    process.exit(1);
  }
  console.log(`product-seo.json written (${records.length} products, ${EXCLUDED_PRODUCTS.length} excluded)`);
}

main();
