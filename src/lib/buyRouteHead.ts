import { improveProductHead } from "@/lib/productDescriptionUpdate";
/**
 * SSR head() builder for /buy/$slug.
 *
 * Mirrors exactly what BuyProductLandingPage + ProductSEO render client-side
 * via Helmet, so the initial server HTML carries the correct title, meta
 * description, robots directive, canonical tag and Product/Breadcrumb/FAQ
 * structured data for crawlers.
 */
import {
  productLandingMap,
  SITE_URL,
  type ProductLandingEntry,
} from "@/data/productLandingRegistry";
import { buyLandingMap, type BuyLandingPage } from "@/data/buyLandingPages";
import { getPeptideChemistry } from "@/data/peptideChemistry";
import { enhanceSeoHead, ROOT_INHERITED_HEAD } from "@/lib/aflSeoEnhance";
import { getProductReviewStats } from "@/data/productReviewStats";
import { getProductImage } from "@/utils/productImages";
import {
  buildProductHeadParts,
  type SEOProduct,
} from "@/components/seo/ProductSEO";

const escapeJsonForHtml = (value: unknown) =>
  JSON.stringify(value).replace(/</g, "\\u003c");

type HeadMeta = Record<string, string>;
type HeadLink = Record<string, string>;
type HeadScript = { type?: string; children: string };

export interface RouteHeadResult {
  meta: HeadMeta[];
  links: HeadLink[];
  scripts: HeadScript[];
}

function toSocialImage(staticImage: string): string {
  if (/^https?:\/\//i.test(staticImage)) return staticImage;
  if (!staticImage) return `${SITE_URL}/og-image.png`;
  return `${SITE_URL}${staticImage.startsWith("/") ? staticImage : `/${staticImage}`}`;
}

function productEntryHead(product: ProductLandingEntry): RouteHeadResult {
  const chemistry = getPeptideChemistry(product.slug);
  const firstVariant = product.variants[0];
  const staticImage = getProductImage(firstVariant?.id ?? product.id);
  const socialImage = toSocialImage(staticImage);

  const seoProduct: SEOProduct = {
    id: String(product.id),
    slug: product.slug,
    name: product.displayName,
    shortName: product.shortName,
    reviewStats: getProductReviewStats(product.slug),
    researchProductLabel: "research-grade peptide",
    purity: product.purity,
    hasThirdPartyCoa: true,
    coaUrl: product.coaUrl,
    imageUrl: socialImage,
    casNumber: chemistry?.casNumber ?? null,
    synonyms: chemistry?.synonyms ?? null,
    molecularFormula: product.molecularFormula ?? null,
    molecularWeight: product.molecularWeight ?? null,
    storage: product.storage,
    physicalForm: product.form,
    variants: product.variants.map((variant) => ({
      id: String(variant.id),
      label: variant.label,
      price: variant.price,
      sku: variant.sku,
      inStock: variant.inStock,
      url: `${product.canonicalUrl}?variant=${variant.id}`,
    })),
  };

  const parts = buildProductHeadParts(seoProduct, {
    title: product.seoTitle,
    description: product.seoDescription,
    image: socialImage,
    canonical: product.canonicalUrl,
    noindex: product.isIndexable === false,
  });

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: "Research Peptides",
        item: `${SITE_URL}/research-peptides-for-sale`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.displayName,
        item: product.canonicalUrl,
      },
    ],
  };

  const faqSchema = product.faqs.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: product.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: f.linkLabel ? `${f.a} ${f.linkLabel}.` : f.a,
          },
        })),
      }
    : null;

  const alt = `${product.displayName} research peptide vial — Amino Fuel Labs`;

  return {
    meta: [
      { title: parts.title },
      { name: "description", content: parts.description },
      
      { name: "robots", content: parts.robotsContent },
      { name: "googlebot", content: parts.googlebotContent },
      { property: "og:type", content: "product" },
      { property: "og:site_name", content: "Amino Fuel Labs" },
      { property: "og:locale", content: "en_US" },
      { property: "og:title", content: parts.title },
      { property: "og:description", content: parts.description },
      { property: "og:url", content: parts.url },
      { property: "og:image", content: socialImage },
      { property: "og:image:alt", content: alt },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@AminoFuelLabs" },
      { name: "twitter:title", content: parts.title },
      { name: "twitter:description", content: parts.description },
      { name: "twitter:image", content: socialImage },
      { name: "twitter:image:alt", content: alt },
      // Brand is declared once, in the Product JSON-LD. An additional
      // og "product:brand" tag makes Google read a second brand value for
      // the same item ("duplicate field brand").

    ],
    links: [
      { rel: "canonical", href: parts.url },
      { rel: "alternate", hrefLang: "en", href: parts.url },
      { rel: "alternate", hrefLang: "x-default", href: parts.url },
      // Preload the LCP product image so it starts downloading with the HTML.
      ...(staticImage && !/^https?:\/\//i.test(staticImage)
        ? [
            {
              rel: "preload",
              as: "image",
              href: staticImage,
              fetchPriority: "high",
            },
          ]
        : []),
    ],
    scripts: [
      { type: "application/ld+json", children: parts.schemaJson },
      {
        type: "application/ld+json",
        children: escapeJsonForHtml(breadcrumbSchema),
      },
      ...(faqSchema
        ? [
            {
              type: "application/ld+json",
              children: escapeJsonForHtml(faqSchema),
            },
          ]
        : []),
    ],
  };
}

function editorialPageHead(page: BuyLandingPage): RouteHeadResult {
  const canonical = `${SITE_URL}/buy/${page.slug}`;
  const ogImage = `${SITE_URL}/og-image.png`;

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: page.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return {
    meta: [
      { title: page.title },
      { name: "description", content: page.metaDescription },
      
      {
        name: "robots",
        content: "index, follow, max-image-preview:large, max-snippet:-1",
      },
      { property: "og:type", content: "product" },
      { property: "og:site_name", content: "Amino Fuel Labs" },
      { property: "og:title", content: page.title },
      { property: "og:description", content: page.metaDescription },
      { property: "og:url", content: canonical },
      { property: "og:image", content: ogImage },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@AminoFuelLabs" },
      { name: "twitter:title", content: page.title },
      { name: "twitter:description", content: page.metaDescription },
      { name: "twitter:image", content: ogImage },
    ],
    links: [
      { rel: "canonical", href: canonical },
      { rel: "alternate", hrefLang: "en", href: canonical },
      { rel: "alternate", hrefLang: "x-default", href: canonical },
    ],
    scripts: [
      { type: "application/ld+json", children: escapeJsonForHtml(faqSchema) },
    ],
  };
}

/**
 * Fills only head fields absent from the built inventory (including the
 * root-level tags). The builders above already emit the full set, so this
 * acts as a guard rather than a content change.
 */
function withEnhancement(result: RouteHeadResult, canonicalUrl: string): RouteHeadResult {
  const noindex = result.meta.some(
    (tag) => tag.name === "robots" && /noindex/i.test(tag.content ?? ""),
  );
  const { head } = enhanceSeoHead(
    { meta: result.meta, links: result.links },
    {
      requestUrl: canonicalUrl,
      canonicalUrl,
      status: 200,
      indexable: !noindex,
      inventoryComplete: true,
      inheritedHeads: [ROOT_INHERITED_HEAD],
    },
  );
  return {
    ...result,
    meta: (head.meta ?? result.meta) as HeadMeta[],
    links: (head.links ?? result.links) as HeadLink[],
  };
}

/** Build head() output for /buy/$slug from the canonical registries. */
export function buildBuyRouteHead(
  normalizedSlug: string,
): RouteHeadResult | undefined {
  const product = productLandingMap.get(normalizedSlug);
  if (product) {
    return improveProductHead(
      product.slug,
      withEnhancement(productEntryHead(product), product.canonicalUrl),
    );
  }

  const editorial = buyLandingMap.get(normalizedSlug);
  if (editorial) {
    return withEnhancement(
      editorialPageHead(editorial),
      `${SITE_URL}/buy/${editorial.slug}`,
    );
  }

  return undefined;
}
