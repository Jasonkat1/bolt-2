import { Helmet } from "@/lib/helmet-compat";
import {
  buildReturnPolicySchema,
  buildShippingDetailsSchema,
} from "@/data/commercePolicy";
import { productCanonicalPath } from "@/data/productLandingRegistry";

const SITE_URL = "https://www.aminofuellabs.com";
const FREE_SHIPPING_COPY = "Free delivery over $300";

export type SEOProductVariant = {
  id: string;
  label: string;
  price: number | string;
  sku?: string | null;
  inStock: boolean;
  url?: string | null;
};

export type SEOProduct = {
  id: string;
  slug: string;
  name: string;
  shortName?: string | null;
  researchProductLabel?: string | null;
  purity?: string | number | null;
  hasThirdPartyCoa: boolean;
  coaUrl?: string | null;
  imageUrl?: string | null;
  /** Chemical identity data surfaced on-page and in structured data. */
  casNumber?: string | null;
  synonyms?: string[] | null;
  molecularFormula?: string | null;
  molecularWeight?: string | null;
  storage?: string | null;
  physicalForm?: string | null;
  variants: SEOProductVariant[];
  /** Real approved-review aggregates; omitted when a product has none. */
  reviewStats?: {
    ratingValue: number;
    reviewCount: number;
    review: {
      author: string;
      datePublished: string;
      ratingValue: number;
      reviewBody: string;
    };
  };
};

function reviewSchema(product: SEOProduct) {
  const stats = product.reviewStats;
  if (!stats) return {};
  return {
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: stats.ratingValue,
      reviewCount: stats.reviewCount,
      bestRating: 5,
      worstRating: 1,
    },
    review: {
      "@type": "Review",
      author: { "@type": "Person", name: stats.review.author },
      datePublished: stats.review.datePublished,
      reviewBody: stats.review.reviewBody,
      reviewRating: {
        "@type": "Rating",
        ratingValue: stats.review.ratingValue,
        bestRating: 5,
        worstRating: 1,
      },
    },
  };
}

/**
 * Chemical/handling facts emitted as schema.org PropertyValue entries.
 * On a multi-size ProductGroup the shared form must stay quantity-neutral:
 * "Lyophilized Powder (10mg)" would assign one variant's fill to the group.
 */
function chemistryProperties(product: SEOProduct, quantityNeutralForm = false) {
  const physicalForm = quantityNeutralForm
    ? (product.physicalForm ?? "").replace(/\s*\([^)]*\)\s*$/, "").trim()
    : product.physicalForm ?? "";

  const rows: { name: string; value: string }[] = [
    { name: "CAS Number", value: product.casNumber ?? "" },
    { name: "Molecular Formula", value: product.molecularFormula ?? "" },
    { name: "Molecular Weight", value: product.molecularWeight ?? "" },
    { name: "Physical Form", value: physicalForm },
    { name: "Storage", value: product.storage ?? "" },
    { name: "Intended Use", value: "Laboratory research use only" },
  ].filter((row) => Boolean(row.value));

  return rows.map((row) => ({
    "@type": "PropertyValue",
    name: row.name,
    value: row.value,
  }));
}

function alternateNames(product: SEOProduct) {
  const names = (product.synonyms ?? []).filter(Boolean);
  return names.length ? { alternateName: names } : {};
}

const toNumber = (value: number | string) => {
  const result = typeof value === "number" ? value : Number(value);
  return Number.isFinite(result) ? result : null;
};

const money = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

const escapeJsonForHtml = (value: unknown) =>
  JSON.stringify(value).replace(/</g, "\\u003c");

function purityCopy(purity: SEOProduct["purity"]) {
  if (typeof purity === "number") return `${purity}% purity`;

  if (typeof purity === "string" && purity.trim()) {
    const text = purity.trim();
    return /purity$/i.test(text) ? text : `${text} purity`;
  }

  return "99%+ purity";
}

type ProductMetaLabel = {
  label: string;
  productType?: string;
};

export const PRODUCT_META_LABELS: Record<string, ProductMetaLabel> = {
  "5-amino-1mq": { label: "5-AMINO-1MQ", productType: "research-grade compound" },
  aicar: { label: "AICAR", productType: "research-grade compound" },
  "aod-9604": { label: "AOD-9604" },
  "ara-290": { label: "ARA-290 (CIBINETIDE)" },
  "bpc-157": { label: "BPC-157" },
  "cjc-1295-ipamorelin": { label: "CJC-1295 / IPAMORELIN" },
  dihexa: { label: "DIHEXA" },
  dsip: { label: "DSIP" },
  epithalon: { label: "EPITHALON" },
  "ghk-cu": { label: "GHK-CU" },
  hcg: { label: "HCG", productType: "research-grade peptide hormone" },
  hgh: { label: "HGH", productType: "research-grade peptide hormone" },
  hmg: { label: "HMG", productType: "research-grade peptide hormone" },
  kisspeptin: { label: "KISSPEPTIN" },
  kpv: { label: "KPV" },
  "ll-37": { label: "LL-37" },
  "melanotan-1": { label: "MELANOTAN-1" },
  "melanotan-2": { label: "MELANOTAN-2" },
  "mots-c": { label: "MOTS-C" },
  "nad-plus": { label: "NAD+", productType: "research-grade coenzyme" },
  "pnc-27": { label: "PNC-27" },
  "pt-141": { label: "PT-141 (BREMELANOTIDE)" },
  retatrutide: { label: "RETATRUTIDE (RETA)" },
  selank: { label: "SELANK" },
  semax: { label: "SEMAX" },
  "slu-pp-322": { label: "SLU-PP-332", productType: "research-grade compound" },
  "ss-31": { label: "SS-31 (ELAMIPRETIDE)" },
  "tb-500": { label: "TB-500" },
  tesamorelin: { label: "TESAMORELIN" },
  testagen: { label: "TESTAGEN" },
  thymalin: { label: "THYMALIN" },
  "thymosin-alpha-1": { label: "THYMOSIN ALPHA-1" },
  tirzepatide: { label: "TIRZEPATIDE" },
  vilon: { label: "VILON" },
  vip: { label: "VIP" },
};

function productMetaLabel(product: SEOProduct): ProductMetaLabel {
  return (
    PRODUCT_META_LABELS[product.slug] || {
      label: productNameLine(product),
      productType: product.researchProductLabel?.trim() || "research-grade peptide",
    }
  );
}

function productNameLine(product: SEOProduct) {
  const name = product.name.toUpperCase();
  const shortName = product.shortName?.trim();

  return shortName
    ? `${name} (${shortName.toUpperCase()})`
    : name;
}

function canonicalUrl(product: SEOProduct) {
  // Legacy-ranked products keep their /peptides/:slug address (see
  // LEGACY_CANONICAL_SLUGS); everything else uses /buy/:slug.
  return `${SITE_URL}${productCanonicalPath(product.slug)}`;
}

function productDescription(product: SEOProduct) {
  const config = productMetaLabel(product);
  const productType =
    config.productType ||
    product.researchProductLabel?.trim() ||
    "research-grade peptide";

  const testing = product.hasThirdPartyCoa
    ? `third-party tested with COA available (${purityCopy(product.purity)})`
    : "with batch documentation available";

  return `${config.label} — ${productType}, ${testing}. For laboratory research use only. Fast USA shipping.`;
}

function availability(product: SEOProduct) {
  return product.variants.some((variant) => variant.inStock)
    ? "In stock"
    : "Out of stock";
}

function priceRange(product: SEOProduct) {
  const prices = product.variants
    .map((variant) => toNumber(variant.price))
    .filter((price): price is number => price !== null)
    .sort((a, b) => a - b);

  if (!prices.length) return null;

  const min = money(prices[0]);
  const max = money(prices[prices.length - 1]);

  return min === max ? min : `${min} to ${max}`;
}

export function getBuyMetaLayout(product: SEOProduct) {
  const description = productDescription(product);

  const offerLine = [
    priceRange(product),
    availability(product),
    FREE_SHIPPING_COPY,
  ]
    .filter(Boolean)
    .join(" · ");

  return {
    description,
    offerLine,
    metaDescription: `${description} ${offerLine}`,
  };
}

function offerSchema(
  product: SEOProduct,
  variant: SEOProductVariant,
) {
  const price = toNumber(variant.price);

  if (price === null) return null;

  return {
    "@type": "Offer",

    url:
      variant.url ||
      `${canonicalUrl(product)}?variant=${encodeURIComponent(
        variant.id,
      )}`,

    priceCurrency: "USD",
    price: price.toFixed(2),

    availability: variant.inStock
      ? "https://schema.org/InStock"
      : "https://schema.org/OutOfStock",

    itemCondition: "https://schema.org/NewCondition",

    validFrom: "2026-01-01",

    // Google Merchant listings requires an explicit price validity end date.
    // Fixed (not computed) so SSR, prerendered HTML and hydration always agree.
    priceValidUntil: "2027-12-31",

    seller: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Amino Fuel Labs",
      url: SITE_URL,
    },

    shippingDetails: buildShippingDetailsSchema(price),
    hasMerchantReturnPolicy: buildReturnPolicySchema(),
  };
}

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Parent products in the catalog are named after their first strength
 * ("Epithalon 10mg"). For a ProductGroup the parent must carry the bare
 * compound name so each variant reads "Epithalon 50mg" rather than
 * "Epithalon 10mg 50mg". Strength text always comes from the real variant
 * label — never parsed out of a broken title.
 */
function parentBaseName(product: SEOProduct) {
  const name = product.name.trim();

  for (const variant of product.variants) {
    const label = variant.label?.trim();
    if (!label) continue;

    const trailing = new RegExp(`\\s*${escapeRegExp(label)}$`, "i");
    if (trailing.test(name)) {
      const stripped = name.replace(trailing, "").trim();
      if (stripped) return stripped;
    }
  }

  return name;
}

function variantName(baseName: string, label: string) {
  const trimmed = label.trim();
  if (!trimmed) return baseName;

  const trailing = new RegExp(`\\s*${escapeRegExp(trimmed)}$`, "i");
  return trailing.test(baseName) ? baseName : `${baseName} ${trimmed}`;
}

function productSchema(
  product: SEOProduct,
  descriptionOverride?: string,
) {
  const url = canonicalUrl(product);
  const description = descriptionOverride || productDescription(product);

  const image = product.imageUrl
    ? [product.imageUrl]
    : undefined;

  const pricedVariants = product.variants.filter(
    (variant) => toNumber(variant.price) !== null,
  );

  if (pricedVariants.length > 1) {
    const baseName = parentBaseName({ ...product, variants: pricedVariants });

    return {
      "@context": "https://schema.org",
      "@type": "ProductGroup",
      "@id": `${url}#product-group`,

      name: baseName,
      description,
      url,

      productGroupID: product.id,
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      category: "Research chemicals",

      ...(pricedVariants[0]?.sku ? { sku: pricedVariants[0].sku } : {}),

      ...alternateNames(product),
      additionalProperty: chemistryProperties(product, true),
      ...reviewSchema(product),

      variesBy: [
        "https://schema.org/size",
      ],

      brand: {
        "@type": "Brand",
        name: "Amino Fuel Labs",
      },

      ...(image ? { image } : {}),

      hasVariant: pricedVariants.map((variant) => ({
        "@type": "Product",

        "@id": `${url}#variant-${variant.id}`,

        name: variantName(baseName, variant.label),

        ...(variant.sku
          ? { sku: variant.sku }
          : {}),

        ...(image ? { image } : {}),

        description,

        brand: {
          "@type": "Brand",
          name: "Amino Fuel Labs",
        },

        // Google merchant listings require the varying attribute declared in
        // variesBy to be present on every variant.
        size: variant.label,

        inProductGroupWithID: product.id,

        isVariantOf: {
          "@id": `${url}#product-group`,
        },


        additionalProperty: {
          "@type": "PropertyValue",
          name: "Strength",
          value: variant.label,
        },

        offers: offerSchema(product, variant),
      })),
    };
  }

  const variant = pricedVariants[0];

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,

    name: product.name,
    description,
    url,

    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    category: "Research chemicals",

    ...alternateNames(product),
    additionalProperty: chemistryProperties(product),
    ...reviewSchema(product),

    ...(variant?.sku
      ? { sku: variant.sku }
      : {}),

    ...(image ? { image } : {}),

    brand: {
      "@type": "Brand",
      name: "Amino Fuel Labs",
    },

    // Single-strength products still carry their size so merchant listings
    // never report a missing "size" field.
    ...(variant ? { size: variant.label } : {}),

    ...(variant
      ? {
          offers: offerSchema(product, variant),
        }
      : {}),
  };
}

export interface ProductHeadOverrides {
  title?: string;
  description?: string;
  image?: string;
  canonical?: string;
  noindex?: boolean;
}

/**
 * Shared head-tag builder used by both the client-side <ProductSEO> Helmet
 * component and the SSR route head() so the initial HTML and the hydrated
 * head always agree.
 */
export function buildProductHeadParts(
  product: SEOProduct,
  overrides: ProductHeadOverrides = {},
) {
  const url = overrides.canonical || canonicalUrl(product);

  const { metaDescription: generatedDescription } = getBuyMetaLayout(product);

  const title =
    overrides.title ||
    (product.hasThirdPartyCoa
      ? `${product.name} for Sale | HPLC + COA | Amino Fuel Labs`
      : `${product.name} for Sale | Laboratory Research | Amino Fuel Labs`);

  const description = overrides.description || generatedDescription;
  const image = overrides.image || product.imageUrl || null;

  const schema = productSchema({ ...product, imageUrl: image }, description);

  const noindex = overrides.noindex ?? false;

  return {
    title,
    description,
    url,
    image,
    schema,
    schemaJson: escapeJsonForHtml(schema),
    robotsContent: noindex
      ? "noindex,nofollow"
      : "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1",
    googlebotContent: noindex ? "noindex,nofollow" : "index,follow",
  };
}

export function ProductSEO({
  product,
  title: titleOverride,
  description: descriptionOverride,
  image: imageOverride,
  canonical: canonicalOverride,
  noindex = false,
}: {
  product: SEOProduct;
  title?: string;
  description?: string;
  image?: string;
  canonical?: string;
  noindex?: boolean;
}) {
  const { title, description, url, image, schema, robotsContent, googlebotContent } =
    buildProductHeadParts(product, {
      title: titleOverride,
      description: descriptionOverride,
      image: imageOverride,
      canonical: canonicalOverride,
      noindex,
    });

  return (
    <Helmet prioritizeSeoTags>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />

      <meta name="robots" content={robotsContent} />
      <meta name="googlebot" content={googlebotContent} />

      <meta property="og:type" content="product" />
      <meta property="og:site_name" content="Amino Fuel Labs" />
      <meta property="og:locale" content="en_US" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      {image && (
        <>
          <meta property="og:image" content={image} />
          <meta
            property="og:image:alt"
            content={`${product.name} research peptide vial — Amino Fuel Labs`}
          />
        </>
      )}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@AminoFuelLabs" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      {image && (
        <>
          <meta name="twitter:image" content={image} />
          <meta
            name="twitter:image:alt"
            content={`${product.name} research peptide vial — Amino Fuel Labs`}
          />
        </>
      )}

      {/* Brand lives in the Product JSON-LD only; a second og product:brand
          tag is read by Google as a duplicate brand field. */}


    </Helmet>
  );
}

export function ProductBuyMeta({
  product,
}: {
  product: SEOProduct;
}) {
  const {
    description,
    offerLine,
  } = getBuyMetaLayout(product);

  return (
    <div className="space-y-1">
      <p className="text-sm text-muted-foreground">{description}</p>
      <p className="text-sm font-medium text-foreground">{offerLine}</p>
    </div>
  );
}

export type LiveProductVariant = {
  id: string;
  label?: string;
  price: number | string;
  sku?: string | null;
  is_active?: boolean | null;
  inStock?: boolean | null;
  in_stock?: boolean | null;
  inventory_quantity?: number | null;
};

export type LiveProduct = {
  id: string;
  slug: string;
  name: string;
  shortName?: string | null;
  imageUrl?: string | null;
  image_url?: string | null;
  coaUrl?: string | null;
  coa_url?: string | null;
  hasThirdPartyCoa?: boolean | null;
  third_party_tested?: boolean | null;
  purity?: string | number | null;
  variants: LiveProductVariant[];
};

function liveVariantInStock(variant: LiveProductVariant): boolean {
  if (typeof variant.inStock === "boolean") return variant.inStock;
  if (typeof variant.in_stock === "boolean") return variant.in_stock;
  if (typeof variant.inventory_quantity === "number") return variant.inventory_quantity > 0;
  return variant.is_active !== false;
}

function liveProductHasCoa(product: LiveProduct): boolean {
  if (typeof product.hasThirdPartyCoa === "boolean") return product.hasThirdPartyCoa;
  if (typeof product.third_party_tested === "boolean") return product.third_party_tested;
  return Boolean(product.coaUrl || product.coa_url);
}

export function toSEOProduct(product: LiveProduct): SEOProduct {
  const variants = product.variants.filter((variant) => variant.is_active !== false);

  return {
    id: String(product.id),
    slug: product.slug,
    name: product.name,
    shortName: product.shortName ?? null,
    purity: product.purity ?? null,
    hasThirdPartyCoa: liveProductHasCoa(product),
    coaUrl: product.coaUrl ?? product.coa_url ?? null,
    imageUrl: product.imageUrl ?? product.image_url ?? null,
    variants: variants.map((variant, index) => ({
      id: String(variant.id),
      label: variant.label || `Variant ${index + 1}`,
      price: variant.price,
      sku: variant.sku ?? null,
      inStock: liveVariantInStock(variant),
      url: `${SITE_URL}/buy/${encodeURIComponent(product.slug)}?variant=${encodeURIComponent(String(variant.id))}`,
    })),
  };
}

export function IndividualProductMeta({
  product,
  title,
  description,
  image,
  noindex,
}: {
  product: LiveProduct;
  title?: string;
  description?: string;
  image?: string;
  noindex?: boolean;
}) {
  return (
    <ProductSEO
      product={toSEOProduct(product)}
      title={title}
      description={description}
      image={image}
      noindex={noindex}
    />
  );
}

export default ProductSEO;
