import fs from "fs";
import path from "path";
import { blogPosts } from "../src/data/blogPosts";
import { SEO_LANDING_PAGES } from "../src/data/seoLandingPages";
import { products } from "../src/data/products";
import { BUY_PAGE_SLUGS } from "../src/data/buyLandingPages";
import { PRODUCT_LANDING_PAGES } from "../src/data/productLandingRegistry";
import { RESEARCH_LIBRARY } from "../src/data/researchLibrary";
import { CATEGORY_HUBS } from "../src/data/categoryHubs";

import productSeo from "./generated/product-seo.json";
import { CANONICAL_REDIRECTS } from "../src/data/canonicalRedirects";

const siteUrl = "https://www.aminofuellabs.com";

// Preserve genuine article dates; do not use deployment dates as product lastmod.

interface Entry {
  loc: string;
  lastmod?: string;
  changefreq?: string;
  priority?: string;
  image?: { loc: string; title?: string };
  imageCaption?: string;
}

const staticRoutes: Array<{ path: string; priority?: string; changefreq?: string }> = [
  { path: "/", priority: "1.0", changefreq: "daily" },
  { path: "/contact", priority: "0.6", changefreq: "monthly" },
  { path: "/about", priority: "0.7", changefreq: "monthly" },
  // Legacy catalog URLs permanently redirect here, so only the canonical URL
  // is listed.
  { path: "/research-peptides-for-sale", priority: "0.9", changefreq: "weekly" },
  { path: "/research-products", priority: "0.8", changefreq: "weekly" },

  { path: "/lab-reports", priority: "0.8", changefreq: "monthly" },
  { path: "/quality-testing", priority: "0.8", changefreq: "monthly" },
  { path: "/editorial-policy", priority: "0.3", changefreq: "yearly" },
  { path: "/peptide-info", priority: "0.7", changefreq: "monthly" },
  { path: "/reconstitution-guide", priority: "0.8", changefreq: "monthly" },
  { path: "/blog", priority: "0.9", changefreq: "weekly" },
  { path: "/faq", priority: "0.7", changefreq: "monthly" },
  { path: "/coa", priority: "0.7", changefreq: "monthly" },
  { path: "/wholesale", priority: "0.6", changefreq: "monthly" },
  { path: "/partners", priority: "0.5", changefreq: "monthly" },
  { path: "/press", priority: "0.5", changefreq: "monthly" },
  { path: "/terms", priority: "0.3", changefreq: "yearly" },
  { path: "/disclaimer", priority: "0.3", changefreq: "yearly" },
];

// Canonical product URLs come straight from the product registry: one entry per
// active, indexable product. Variant strengths live on the parent page, so no
// ?strength= parameter URLs and no variant duplicates are ever listed.
const productEntries = PRODUCT_LANDING_PAGES.filter(
  (p) => p.isIndexable && p.landingPageEnabled
).map((p) => ({
  slug: p.slug,
  // Absolute canonical URL from the registry — legacy-ranked products keep
  // their /peptides/:slug address, everything else lists /buy/:slug.
  loc: p.canonicalUrl,
  image: productSeo.products.find((r) => r.slug === p.slug)?.image,
}));
const productSlugSet = new Set(productEntries.map((p) => p.slug));

// Legacy SEO landing-page slugs that now 301/redirect to a canonical URL and
// must never appear in the sitemap.
const STALE_SEO_SLUGS = new Set([
  "buy-research-peptides-online",
  "lab-tested-research-peptides",
  "research-peptides-for-sale", // listed as a static route above
  "peptide-certificate-of-analysis",
  "peptide-research-library",
]);

/** Legacy "*-research-peptide" URLs redirect to /buy/:slug — never list them. */
const isRedirectedSlug = (slug: string) =>
  STALE_SEO_SLUGS.has(slug) || /-research-peptide$/.test(slug);

// --- Main sitemap ---
const mainEntries: Entry[] = [
  ...staticRoutes.map((r) => ({
    loc: `${siteUrl}${r.path}`,
    changefreq: r.changefreq,
    priority: r.priority,
  })),
  // Category hubs — only hubs that resolve at least one active product.
  ...CATEGORY_HUBS.map((hub) => ({
    loc: `${siteUrl}/research-peptides/${hub.slug}`,
    changefreq: "weekly",
    priority: "0.8",
  })),
  // Research Library — index plus every published /learn/:slug reference.
  { loc: `${siteUrl}/learn`, changefreq: "weekly", priority: "0.8" },
  ...RESEARCH_LIBRARY.map((e) => ({
    loc: `${siteUrl}/learn/${e.slug}`,
    changefreq: "monthly",
    priority: "0.6",
  })),

  ...productEntries.map((p) => ({
    loc: p.loc,
    // Product lastmod omitted until a verified content-update date is available.
    changefreq: "weekly",
    priority: "0.9",
    ...(p.image ? { image: { loc: `${siteUrl}${p.image.url}`, title: p.image.alt } } : {}),
  })),
  // Per-product COA pages (/coa/:productId) — one entry per real peptide row.
  // Supply/accessory rows (e.g. id 999 bacteriostatic water kit) have no COA
  // page of their own and permanently redirect, so they are never listed.
  ...products
    .filter((p) => p.category !== "Supplies" && p.id !== 998 && p.id !== 999)
    .map((p) => ({
    loc: `${siteUrl}/coa/${p.id}`,
    changefreq: "monthly",
    priority: "0.5",
  })),
  // Data-driven SEO landing pages — keep only entries the crawler recognizes as routed pages.
  ...SEO_LANDING_PAGES.filter((p) => !isRedirectedSlug(p.slug)).map((p) => ({
    loc: `${siteUrl}/${p.slug}`,
    changefreq: "weekly",
    priority: "0.7",
  })),
  // Long-form /buy/:slug guides that render real content (stacks + comparisons).
  ...BUY_PAGE_SLUGS.filter((slug) => !productSlugSet.has(slug)).map((slug) => ({
    loc: `${siteUrl}/buy/${slug}`,
    changefreq: "weekly",
    priority: "0.7",
  })),
  // Blog posts — listed once, here only (no separate blog sitemap).
  // Future-dated publish dates are never emitted as <lastmod>: a lastmod after
  // today is invalid to crawlers and signals unpublished content.
  ...blogPosts.map((post) => ({
    loc: `${siteUrl}/blog/${post.slug}`,
    ...(isPastDate(post.publishedAt) ? { lastmod: post.publishedAt } : {}),
    changefreq: "monthly",
    priority: "0.8",
    ...(post.image
      ? {
          image: {
            loc: post.image.startsWith("http") ? post.image : `${siteUrl}${post.image}`,
            title: post.title,
          },
        }
      : {}),
  })),
];


function isPastDate(value?: string): boolean {
  if (!value) return false;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return false;
  return d.getTime() <= Date.now();
}

function renderUrl(e: Entry, withImage = false) {
  const lines = [
    `  <url>`,
    `    <loc>${e.loc}</loc>`,
    e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
    e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
    e.priority ? `    <priority>${e.priority}</priority>` : null,
    withImage && e.image
      ? `    <image:image><image:loc>${e.image.loc}</image:loc>${
          e.image.title ? `<image:title>${escapeXml(e.image.title)}</image:title>` : ""
        }${e.imageCaption ? `<image:caption>${escapeXml(e.imageCaption)}</image:caption>` : ""}</image:image>`
      : null,
    `  </url>`,
  ].filter(Boolean);
  return lines.join("\n");
}

function escapeXml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

function wrap(entries: Entry[], includeImageNs = false) {
  const ns = includeImageNs
    ? `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">`
    : `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;
  return [`<?xml version="1.0" encoding="UTF-8"?>`, ns, ...entries.map((e) => renderUrl(e, includeImageNs)), `</urlset>`].join("\n");
}

const outDir = path.resolve("public");

// Single sitemap: every canonical, public, indexable URL exactly once.
const seen = new Set<string>();
// Consolidated Retatrutide URLs now 301 elsewhere — never list a redirect.
const redirectedLocs = new Set(
  Object.keys(CANONICAL_REDIRECTS).map((p) => `${siteUrl}${p}`)
);
const deduped = mainEntries.filter((e) => {
  if (redirectedLocs.has(e.loc)) return false;
  if (seen.has(e.loc)) return false;
  seen.add(e.loc);
  return true;
});
const removedDuplicates = mainEntries.length - deduped.length;

fs.writeFileSync(path.join(outDir, "sitemap.xml"), wrap(deduped, true));

// Legacy multi-sitemap files are retired — remove them so crawlers only ever
// see /sitemap.xml (referenced from robots.txt).
for (const stale of ["sitemap-blog.xml", "sitemap-images.xml", "sitemap-index.xml"]) {
  const p = path.join(outDir, stale);
  if (fs.existsSync(p)) fs.unlinkSync(p);
}

console.log(
  `sitemap.xml written: ${deduped.length} urls (${removedDuplicates} duplicates removed)`

);
