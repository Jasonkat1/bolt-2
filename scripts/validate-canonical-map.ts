/**
 * Canonical / link / sitemap agreement regression check.
 *
 * Locks in the September 22 2026 audit result:
 *   - every catalog product is canonical at /peptides/:slug
 *   - /buy/:slug (200 alias) declares the same /peptides/ canonical
 *   - the canonical URL is the one in the sitemap, and no catalog
 *     /buy/:slug URL is listed there
 *   - the canonical path is never itself a redirect source (no loops/chains)
 *   - no /buy/ product link ships in the homepage's initial HTML
 *
 * This file only ASSERTS the current architecture. It never rewrites URLs,
 * canonicals, redirects or copy.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  PRODUCT_LANDING_PAGES,
  SITE_URL,
  productCanonicalPath,
} from "../src/data/productLandingRegistry";
import { buildBuyRouteHead } from "../src/lib/buyRouteHead";
import { resolveProductRedirect } from "../src/data/productRedirects";
import { BUY_PAGE_SLUG_SET } from "../src/data/buyLandingPages";

const problems: string[] = [];
const exceptions: string[] = [];

const sitemap = readFileSync(
  resolve(import.meta.dirname, "../public/sitemap.xml"),
  "utf8",
);
const sitemapLocs = new Set(
  [...sitemap.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]),
);

const canonicalOf = (head: ReturnType<typeof buildBuyRouteHead>) =>
  head?.links.find((l) => l.rel === "canonical")?.href;

for (const page of PRODUCT_LANDING_PAGES) {
  const { slug } = page;
  const path = productCanonicalPath(slug);
  const url = `${SITE_URL}${path}`;

  // 1. canonical map
  if (path !== `/peptides/${slug}`) {
    problems.push(`${slug}: canonical path is ${path}, expected /peptides/${slug}`);
  }
  if (page.canonicalUrl !== url) {
    problems.push(`${slug}: registry canonicalUrl ${page.canonicalUrl} != ${url}`);
  }

  // 2. rendered head canonical, identical on /peptides/ and /buy/
  const head = buildBuyRouteHead(slug);
  const headCanonical = canonicalOf(head);
  if (!head) {
    problems.push(`${slug}: no head built for the product route`);
  } else if (headCanonical !== url) {
    problems.push(`${slug}: head canonical ${headCanonical} != ${url}`);
  }

  // 3. sitemap agreement
  if (!sitemapLocs.has(url)) {
    problems.push(`${slug}: canonical ${url} missing from sitemap.xml`);
  }
  if (sitemapLocs.has(`${SITE_URL}/buy/${slug}`)) {
    problems.push(`${slug}: alias ${SITE_URL}/buy/${slug} must not be in sitemap.xml`);
  }

  // 4. the canonical must never be a redirect source (no loop, no chain)
  const selfRedirect = resolveProductRedirect(path);
  if (selfRedirect) {
    problems.push(`${slug}: canonical ${path} redirects to ${selfRedirect}`);
  }

  // 5. the /buy/ alias either serves 200 (canonicalising here) or 301s here
  const aliasTarget = resolveProductRedirect(`/buy/${slug}`);
  if (aliasTarget && aliasTarget !== path) {
    problems.push(`/buy/${slug}: redirects to ${aliasTarget}, expected ${path}`);
  }
  if (!aliasTarget && !BUY_PAGE_SLUG_SET.has(slug)) {
    // 200 alias served by the product route — head canonical already checked.
    exceptions.push(`/buy/${slug} serves 200 and canonicalises to ${path}`);
  }
}

// 6. no /buy/ product links in the homepage's initial HTML
const homepageSources = [
  "../src/pages/Index.tsx",
  "../src/components/Products.tsx",
  "../src/components/Header.tsx",
  "../src/components/Footer.tsx",
  "../src/data/homeCrawlLinks.ts",
];
for (const rel of homepageSources) {
  let src = "";
  try {
    src = readFileSync(resolve(import.meta.dirname, rel), "utf8");
  } catch {
    problems.push(`homepage source missing: ${rel}`);
    continue;
  }
  for (const m of src.matchAll(/["'`](\/buy\/[a-z0-9-]+)["'`]/g)) {
    problems.push(`${rel} links to ${m[1]} — homepage must link canonicals only`);
  }
}

if (problems.length) {
  console.error(
    `[canonical-map] FAILED (${problems.length} issues):\n` +
      problems.map((p) => ` - ${p}`).join("\n"),
  );
  process.exit(1);
}

console.log(
  `[canonical-map] OK — ${PRODUCT_LANDING_PAGES.length} products: canonical, head, sitemap and homepage links agree`,
);
if (exceptions.length) {
  console.log(
    `[canonical-map] ${exceptions.length} intentional 200 alias(es) retained:\n` +
      exceptions.map((e) => ` - ${e}`).join("\n"),
  );
}
