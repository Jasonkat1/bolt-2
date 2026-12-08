import { memo, useEffect, useState } from "react";
import { Link } from "@/lib/router-compat";
import { SparklesIcon } from "@/components/icons/InlineIcons";
import doctorAvatar from "@/assets/doctor-avatar.webp";


export const Hero = memo(function Hero() {
  const [showDecor, setShowDecor] = useState(false);

  // Defer expensive decorative blur/pattern layers until after LCP paint
  useEffect(() => {
    const schedule = (cb: () => void) => {
      if (typeof window !== "undefined" && "requestIdleCallback" in window) {
        const id = (window as any).requestIdleCallback(cb, { timeout: 2000 });
        return () => {
          if (typeof (window as any).cancelIdleCallback === "function") {
            (window as any).cancelIdleCallback(id);
          }
        };
      }
      const id = setTimeout(cb, 800);
      return () => clearTimeout(id);
    };
    return schedule(() => setShowDecor(true));
  }, []);

  return (
    <section className="relative min-h-[40vh] flex items-center justify-center pt-10 pb-6 overflow-hidden">
      {/* Background Image */}
      {/* Background Effects */}
      {showDecor && (
        <>
          <div className="absolute inset-0 bg-hero-pattern opacity-50 pointer-events-none afl-cv-hero-bg" aria-hidden="true" />
          <div className="afl-hero-glow afl-glow-blur absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full pointer-events-none" aria-hidden="true" />
          <div className="afl-hero-glow afl-glow-blur absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full pointer-events-none" aria-hidden="true" />
        </>
      )}
      
      <div className="container mx-auto px-4 relative z-10 afl-cv-content">
        <div className="w-full max-w-[1440px] 2xl:max-w-[1600px] mx-auto text-center">
          {/* Dr. Amino Button */}
          <button
            aria-label="Open chat to ask a question"
            onClick={() => {
              window.dispatchEvent(new CustomEvent("open-ai-chat"));
            }}
            className="group flex flex-col items-center gap-1 mb-6 mx-auto transition-transform duration-200 hover:scale-105"
          >
            <div className="relative">
              <img src={doctorAvatar} alt="Dr. Amino" className="w-16 h-16 rounded-full object-cover ring-2 ring-primary/40 shadow-lg" width={64} height={64} loading="lazy" decoding="async" {...({ fetchPriority: "low" } as any)} />
              <SparklesIcon className="w-3.5 h-3.5 absolute -top-1 -right-1 text-accent animate-pulse" />
            </div>
            <span className="text-[10px] font-bold text-primary tracking-wide uppercase animate-pulse">Questions?</span>
          </button>


          {/* H1 - LCP element - simplified for fastest paint */}
          <h1 className="afl-hero-title font-display font-semibold tracking-wider text-white max-w-3xl mx-auto mb-8">
            <span className="block font-display text-lg sm:text-3xl tracking-wider text-foreground mb-2">AMINO FUEL LABS</span>
            <span className="block font-display tracking-wider text-foreground text-3xl md:text-5xl mb-2">PREMIUM PEPTIDES</span>
            <span className="block font-display tracking-wider text-foreground text-lg md:text-2xl">Engineered for Consistency and Purity</span>
          </h1>

          {/* Action Buttons - box of 4, equal size */}
          <nav
            className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-2xl mx-auto mt-8"
            aria-label="Site navigation buttons"
          >
            <Link
              to="/about"
              className="inline-flex items-center justify-center rounded-md bg-primary px-6 py-2.5 text-sm md:text-base font-bold text-primary-foreground shadow-md transition-transform duration-200 hover:scale-105"
            >
              ABOUT US
            </Link>
            <Link
              to="/peptide-info"
              className="inline-flex items-center justify-center rounded-md bg-primary px-6 py-2.5 text-sm md:text-base font-bold text-primary-foreground shadow-md transition-transform duration-200 hover:scale-105"
            >
              PEPTIDE INFO
            </Link>
            <Link
              to="/lab-reports"
              className="inline-flex items-center justify-center rounded-md bg-primary px-6 py-2.5 text-sm md:text-base font-bold text-primary-foreground shadow-md transition-transform duration-200 hover:scale-105"
            >
              LAB REPORTS
            </Link>
            <Link
              to="/faq"
              className="inline-flex items-center justify-center rounded-md bg-primary px-6 py-2.5 text-sm md:text-base font-bold text-primary-foreground shadow-md transition-transform duration-200 hover:scale-105"
            >
              FAQ
            </Link>
          </nav>

          {/* Why Customers Choose Us */}
          <div className="max-w-3xl mx-auto mt-12 mb-2 text-center">
            <h2 className="afl-display-font text-2xl md:text-3xl font-bold mb-4 text-white">
              Why Customers Choose Us
            </h2>
            <div className="text-white/90 text-sm md:text-base font-bold leading-relaxed space-y-4">
              <p>
                At Amino Fuel Labs, transparency comes standard. We offer peptides with 99%+ purity, clear product description, and accessible third-party lab reports—giving you the information you need to order with confidence. With 24/7 support, fast U.S. shipping, and dependable order tracking, we keep you informed from your first question to your final delivery.
              </p>
              <p>
                Clear answers. Responsive support. A straightforward experience. That’s the Amino Fuel Labs standard.
              </p>
            </div>
          </div>

        </div>
      </div>

    </section>
  );
});
