import { Helmet } from "@/lib/helmet-compat";

interface WebVitalsOptimizerProps {
  /** LCP image to preload with high priority */
  lcpImage?: string;
  /** Additional images to preload */
  preloadImages?: string[];
  /** Critical fonts to preload */
  preloadFonts?: string[];
  /** DNS prefetch domains */
  dnsPrefetch?: string[];
  /** Preconnect domains */
  preconnect?: string[];
}

/**
 * Core Web Vitals optimization component
 * Adds resource hints for LCP, reduces CLS, and improves FID/INP
 */
export const WebVitalsOptimizer = ({
  lcpImage,
  preloadImages = [],
  preloadFonts = [],
  dnsPrefetch = [],
  preconnect = [],
}: WebVitalsOptimizerProps) => {
  return (
    <Helmet>
      {/* LCP Optimization - Preload critical image */}
      {lcpImage && (
        <link
          rel="preload"
          as="image"
          href={lcpImage}
          {...({ fetchPriority: "high" } as any)}
        />
      )}

      {/* Preload additional critical images */}
      {preloadImages.map((img, idx) => (
        <link
          key={`preload-img-${idx}`}
          rel="preload"
          as="image"
          href={img}
        />
      ))}

      {/* Font preloading for reduced CLS */}
      {preloadFonts.map((font, idx) => (
        <link
          key={`preload-font-${idx}`}
          rel="preload"
          as="font"
          type="font/woff2"
          href={font}
          crossOrigin="anonymous"
        />
      ))}

      {/* DNS Prefetch for third-party resources */}
      {dnsPrefetch.map((domain, idx) => (
        <link key={`dns-${idx}`} rel="dns-prefetch" href={domain} />
      ))}

      {/* Preconnect for critical third-party resources */}
      {preconnect.map((domain, idx) => (
        <link key={`preconnect-${idx}`} rel="preconnect" href={domain} crossOrigin="anonymous" />
      ))}
    </Helmet>
  );
};

export default WebVitalsOptimizer;
