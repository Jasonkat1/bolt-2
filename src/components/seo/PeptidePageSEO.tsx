import { useEffect } from 'react';
import { Helmet } from "@/lib/helmet-compat";
import { WebVitalsOptimizer } from './WebVitalsOptimizer';
import { setRouteSEO } from '@/utils/setRouteSEO';

interface PeptidePageSEOProps {
  name: string;
  title: string;
  description: string;
  keywords: string[];
  canonicalPath: string;
  ogTitle: string;
  ogDescription: string;
  productImage: string;
  productPrice: string;
  productSku: string;
  /** Deprecated: unused — ratings are not emitted as structured data. */
  ratingValue?: string;
  reviewCount?: string;
  /** Hero/LCP image for the page */
  heroImage?: string;
}

const BASE_URL = 'https://www.aminofuellabs.com';

/**
 * Comprehensive SEO component for peptide landing pages
 * Includes Core Web Vitals optimizations
 */
export const PeptidePageSEO = ({
  name,
  title,
  description,
  keywords,
  canonicalPath,
  ogTitle,
  ogDescription,
  productImage,
  productPrice,
  productSku,
  ratingValue,
  reviewCount,
  heroImage,
}: PeptidePageSEOProps) => {
  const canonicalUrl = `${BASE_URL}${canonicalPath}`;
  void ratingValue;
  void reviewCount;

  useEffect(() => {
    setRouteSEO({
      title,
      description,
      canonical: canonicalUrl,
    });
  }, [title, description, canonicalUrl]);

  return (
    <>
      {/* Core Web Vitals Optimizations */}
      <WebVitalsOptimizer
        lcpImage={heroImage || productImage}
        preconnect={[
          'https://cdn.jsdelivr.net',
          'https://fonts.gstatic.com'
        ]}
        dnsPrefetch={[
          '//www.google-analytics.com',
          '//www.googletagmanager.com'
        ]}
      />

      <Helmet>
        {/* Primary Meta Tags */}
        <title>{title}</title>
        <meta name="description" content={description} />
        {/* meta keywords intentionally omitted — ignored by search engines */}
        <link rel="canonical" href={canonicalUrl} />

        {/* Robots with enhanced directives */}
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />

        {/* Open Graph */}
        <meta property="og:title" content={ogTitle} />
        <meta property="og:description" content={ogDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="product" />
        <meta property="og:image" content={productImage} />
        <meta property="og:image:alt" content={`${name} - Amino Fuel Labs`} />
        <meta property="og:site_name" content="Amino Fuel Labs" />
        <meta property="og:locale" content="en_US" />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={ogTitle} />
        <meta name="twitter:description" content={ogDescription} />
        <meta name="twitter:image" content={productImage} />
        <meta name="twitter:image:alt" content={`${name} - Amino Fuel Labs`} />

        {/* Product meta tags */}
        <meta property="product:price:amount" content={productPrice} />
        <meta property="product:price:currency" content="USD" />
        <meta property="product:availability" content="InStock" />
        <meta property="product:brand" content="Amino Fuel Labs" />
      </Helmet>
    </>
  );
};

export default PeptidePageSEO;
