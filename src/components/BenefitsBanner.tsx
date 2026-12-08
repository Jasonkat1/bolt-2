import { memo } from "react";

import benefits480 from "@/assets/images/benefits-banner-v2-480.avif";
import benefits672 from "@/assets/images/benefits-banner-v2-672.avif";
import benefitsBanner from "@/assets/images/benefits-banner-v2-768.avif";

// Hashed, long-cacheable AVIF variants. This banner is the measured mobile LCP
// element, so it loads eagerly at high priority and is preloaded from the
// homepage route head().
export const BENEFITS_BANNER_SRC = benefitsBanner;
export const BENEFITS_BANNER_AVIF_SRCSET = `${benefits480} 480w, ${benefits672} 672w, ${benefitsBanner} 768w`;
export const BENEFITS_BANNER_SIZES = "(max-width: 768px) 90vw, 672px";
export const BENEFITS_BANNER_WEBP_SRCSET =
  "/images/benefits-banner-v2-480.webp 480w, /images/benefits-banner-v2-768.webp 768w, /images/benefits-banner-v2-848.webp 848w";

export const BenefitsBanner = memo(function BenefitsBanner() {
  return (
    <section className="pt-4 pb-2 md:pt-6 md:pb-3 relative overflow-hidden" aria-label="Research peptide benefits">
      <div className="w-full max-w-md md:max-w-2xl lg:max-w-3xl mx-auto px-4">
        <picture>
          <source type="image/avif" srcSet={BENEFITS_BANNER_AVIF_SRCSET} sizes={BENEFITS_BANNER_SIZES} />
          <source type="image/webp" srcSet={BENEFITS_BANNER_WEBP_SRCSET} sizes={BENEFITS_BANNER_SIZES} />
          <img
            src={benefitsBanner}
            alt="Optimize. Restore. Thrive. Peptide research by category: cellular repair and resilience, energy performance and recovery, metabolic research, inflammation and mobility, skin and healthy aging, cognitive and sleep research. Research use only."
            width={768}
            height={1145}
            className="w-full h-auto rounded-xl border border-border/40 shadow-md"
            sizes={BENEFITS_BANNER_SIZES}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
      </div>
    </section>
  );
});
