import { Helmet } from "@/lib/helmet-compat";

interface SEOProps {
  title?: string;
  description?: string;
  canonical?: string;
  type?: 'website' | 'article' | 'product';
  image?: string;
  imageAlt?: string;
  keywords?: string[];
  article?: {
    publishedTime?: string;
    modifiedTime?: string;
    author?: string;
    section?: string;
    tags?: string[];
  };
  product?: {
    price?: number;
    currency?: string;
    availability?: 'InStock' | 'OutOfStock' | 'PreOrder';
    brand?: string;
    sku?: string;
    rating?: number;
    reviewCount?: number;
  };
  noindex?: boolean;
  /** Alias of `noindex` for convenience. */
  noIndex?: boolean;
  jsonLd?: object;
}

const BASE_URL = 'https://www.aminofuellabs.com';
// Modeled after the highest-ranking peptide vendor SERPs (Pepta Labs, Aura Research,
// Biotech Peptides). Short, benefit-led titles ≤ 60 chars test best on Google.
const DEFAULT_TITLE = 'Buy Research Peptides Online | COA-Lab Tested | Amino Fuel Labs';
const DEFAULT_DESCRIPTION = 'Shop lab-tested research peptides with verified COAs, 99%+ purity documentation, secure ordering, and fast U.S. shipping from Amino Fuel Labs.';
const DEFAULT_IMAGE = `${BASE_URL}/og-image.png`;
const DEFAULT_IMAGE_ALT = 'Amino Fuel Labs lab-tested research peptides';
const DEFAULT_KEYWORDS: string[] = [];

export const SEO = ({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  canonical,
  type = 'website',
  image = DEFAULT_IMAGE,
  imageAlt = DEFAULT_IMAGE_ALT,
  keywords = DEFAULT_KEYWORDS,
  article,
  product,
  noindex = false,
  noIndex = false,
  jsonLd,
}: SEOProps) => {
  const isNoIndex = noindex || noIndex;
  const fullTitle = title === DEFAULT_TITLE || title.includes('Amino Fuel Labs') ? title : `${title} | Amino Fuel Labs`;
  const canonicalUrl = canonical ? `${BASE_URL}${canonical}` : undefined;
  // Generate Article JSON-LD
  const articleJsonLd = type === 'article' && article ? {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description: description,
    image: image,
    author: {
      '@type': 'Organization',
      name: article.author || 'Amino Fuel Labs Research Team',
      url: BASE_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Amino Fuel Labs',
      logo: {
      '@type': 'ImageObject',
      url: `${BASE_URL}/logo-google.png`,
    },
    },
    datePublished: article.publishedTime,
    dateModified: article.modifiedTime || article.publishedTime,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    articleSection: article.section,
  } : null;

  // Product JSON-LD is emitted only by ProductSEO on product detail pages.
  // The SEO component does not emit Product structured data, avoiding duplicates.

  const robotsContent = isNoIndex
    ? "noindex,nofollow"
    : "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1";
  const googlebotContent = isNoIndex ? "noindex,nofollow" : "index,follow";

  return (
    <Helmet prioritizeSeoTags>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {/* meta keywords intentionally omitted — ignored by search engines */}
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}

      {/* Robots */}
      <meta name="robots" content={robotsContent} />
      <meta name="googlebot" content={googlebotContent} />

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={type} />
      {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}
      <meta property="og:image" content={image} />
      <meta property="og:image:alt" content={imageAlt} />
      <meta property="og:site_name" content="Amino Fuel Labs" />
      <meta property="og:locale" content="en_US" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@AminoFuelLabs" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content={imageAlt} />

      {/* Article specific meta */}
      {type === 'article' && article && (
        <>
          {article.publishedTime && (
            <meta property="article:published_time" content={article.publishedTime} />
          )}
          {article.modifiedTime && (
            <meta property="article:modified_time" content={article.modifiedTime} />
          )}
          {article.author && <meta property="article:author" content={article.author} />}
          {article.section && <meta property="article:section" content={article.section} />}
          {article.tags?.map((tag, index) => (
            <meta key={index} property="article:tag" content={tag} />
          ))}
        </>
      )}

      {/* Product specific meta */}
      {type === 'product' && product && (
        <>
          {product.price && (
            <meta property="product:price:amount" content={product.price.toString()} />
          )}
          {product.currency && (
            <meta property="product:price:currency" content={product.currency} />
          )}
          {product.availability && (
            <meta property="product:availability" content={product.availability} />
          )}
          {product.brand && <meta property="product:brand" content={product.brand} />}
        </>
      )}

      {/* JSON-LD Structured Data */}
      {articleJsonLd && (
        <script type="application/ld+json">
          {JSON.stringify(articleJsonLd)}
        </script>
      )}
      {jsonLd && (
        <script type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </script>
      )}
    </Helmet>
  );
};

export default SEO;
