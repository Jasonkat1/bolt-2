import { Suspense, memo, forwardRef, useEffect, useRef, useState } from "react";
import { useLocation } from "@/lib/router-compat";
import { Header } from "@/components/Header";
import { DailyDealBanner } from "@/components/DailyDealBanner";
import { Hero } from "@/components/Hero";
import { Products } from "@/components/Products";
import { Footer } from "@/components/Footer";


import { isAgeVerified, isCrawler, isSearchCrawler } from "@/lib/ageGate";
import { lazyChunk } from "@/lib/lazyChunk";
import { useNearViewport } from "@/hooks/useNearViewport";


const AgeVerification = lazyChunk(() => import("@/components/AgeVerification"), m => m.AgeVerification);
const FeaturedInCarousel = lazyChunk(() => import("@/components/FeaturedInCarousel"), m => m.FeaturedInCarousel);
const WelcomePromo = lazyChunk(() => import("@/components/WelcomePromo"), m => m.WelcomePromo);
const AIChatbot = lazyChunk(() => import("@/components/AIChatbot"), m => m.AIChatbot);

const Reviews = lazyChunk(() => import("@/components/ReviewsWithAuth"));

const SectionSkeleton = forwardRef<HTMLDivElement>(function SectionSkeleton(_, ref) {
  return <div ref={ref} className="min-h-[40vh] bg-muted/5 content-visibility-auto" />;
});

const Index = memo(function Index() {
  const location = useLocation();
  const isContactRoute = location.pathname === "/contact";
  const [needsVerification, setNeedsVerification] = useState(false);
  const [searchCrawler, setSearchCrawler] = useState(false);

  useEffect(() => {
    const crawler = isCrawler();
    if (!isAgeVerified() && !crawler) {
      setNeedsVerification(true);
    } else if (!crawler) {
      // Returning visitors skip the age gate, so show the welcome offer directly.
      let dismissed = false;
      try {
        dismissed = sessionStorage.getItem("welcome-promo-dismissed") === "true";
      } catch {
        /* storage unavailable */
      }
      if (!dismissed) setShowWelcomePromo(true);
    }
    // Search-engine and social crawlers never scroll, so render everything.
    if (isSearchCrawler()) setSearchCrawler(true);
  }, []);

  const [heroBackground, setHeroBackground] = useState<string | null>(null);
  const [showChatbot, setShowChatbot] = useState(false);
  const [showWelcomePromo, setShowWelcomePromo] = useState(false);
  const [showAboveHero, setShowAboveHero] = useState(false);
  const [chatOpenSignal, setChatOpenSignal] = useState(0);
  const [showDailyDeal, setShowDailyDeal] = useState(true);

  useEffect(() => {
    try {
      const dismissed = sessionStorage.getItem("daily-deal-banner-dismissed") === "true";
      setShowDailyDeal(!dismissed);
    } catch {
      setShowDailyDeal(true);
    }
  }, []);

  const productsRef = useRef<HTMLDivElement | null>(null);
  const reviewsRef = useRef<HTMLDivElement | null>(null);
  

  const showProducts = useNearViewport(
    productsRef,
    "200px 0px",
    searchCrawler || isContactRoute || location.hash === "#products",
  );
  const showReviews = useNearViewport(
    reviewsRef,
    "150px 0px",
    searchCrawler || isContactRoute || location.hash === "#reviews",
  );

  // Load the "Seen In" carousel only after the page has fully loaded.
  useEffect(() => {
    let cancel: (() => void) | undefined;
    const schedule = () => {
      const idle = (window as any).requestIdleCallback;
      if (typeof idle === "function") {
        const id = idle(() => setShowAboveHero(true), { timeout: 3000 });
        cancel = () => {
          const cancelIdle = (window as any).cancelIdleCallback;
          if (typeof cancelIdle === "function") cancelIdle(id);
        };
        return;
      }
      const id = window.setTimeout(() => setShowAboveHero(true), 3000);
      cancel = () => window.clearTimeout(id);
    };
    if (document.readyState === "complete") {
      schedule();
    } else {
      window.addEventListener("load", schedule, { once: true });
    }
    return () => {
      window.removeEventListener("load", schedule);
      cancel?.();
    };
  }, []);

  useEffect(() => {
    if (heroBackground || !showProducts) return;
    let cancelled = false;
    import("@/assets/hero-vials.webp").then((module) => {
      if (!cancelled) setHeroBackground(module.default);
    });
    return () => {
      cancelled = true;
    };
  }, [heroBackground, showProducts]);

  useEffect(() => {
    const openChat = () => {
      setShowChatbot(true);
      setChatOpenSignal(signal => signal + 1);
    };
    window.addEventListener("open-ai-chat", openChat);
    return () => window.removeEventListener("open-ai-chat", openChat);
  }, []);

  useEffect(() => {
    const showPromo = () => {
      setNeedsVerification(false);
      setShowWelcomePromo(true);
    };
    window.addEventListener("age-verified", showPromo);
    return () => window.removeEventListener("age-verified", showPromo);
  }, []);

  useEffect(() => {
    if (location.hash !== "#products") return;
    let attempts = 0;
    const tryScroll = () => {
      const el = document.getElementById("products");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      else if (attempts++ < 20) setTimeout(tryScroll, 100);
    };
    tryScroll();
  }, [location]);

  useEffect(() => {
    if (!isContactRoute) return;
    let attempts = 0;
    const tryScroll = () => {
      const el = document.getElementById("contact");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      else if (attempts++ < 20) setTimeout(tryScroll, 100);
    };
    tryScroll();
  }, [isContactRoute]);

  return (
    <div className="min-h-screen bg-background relative">
      {heroBackground && (
        <div 
          className="fixed inset-0 bg-cover bg-center bg-no-repeat opacity-[0.45] pointer-events-none z-0 afl-contain-strict"
          style={{ backgroundImage: `url(${heroBackground})` }}
          aria-hidden="true"
        />
      )}
      {needsVerification && (
        <Suspense fallback={null}>
          <AgeVerification />
        </Suspense>
      )}
      {showWelcomePromo && (
        <Suspense fallback={null}>
          <WelcomePromo initialOpen />
        </Suspense>
      )}
      {showDailyDeal && (
        <DailyDealBanner onDismiss={() => setShowDailyDeal(false)} />
      )}
      <Header announcementOffset={showDailyDeal} />
      <main className={showDailyDeal ? "pt-28" : "pt-20"}>
        {showAboveHero ? (
          <Suspense fallback={<div className="afl-skeleton-h" aria-hidden="true" />}>
            <FeaturedInCarousel />
          </Suspense>
        ) : (
          <div className="afl-skeleton-h" aria-hidden="true" />
        )}
        <Hero />
        <div ref={productsRef} aria-hidden="true" />
        <div id="products" className="afl-cv-products">
          <Products />
        </div>
        <div ref={reviewsRef} aria-hidden="true" />
        {showReviews ? (
          <Suspense fallback={<SectionSkeleton />}>
            <div id="reviews" className="afl-cv-reviews">
              <Reviews />
            </div>
          </Suspense>
        ) : (
          <div id="reviews" className="h-px" />
        )}
      </main>
      <div className="afl-cv-footer">
        <Footer />
      </div>
      {showChatbot && (
        <Suspense fallback={null}>
          <AIChatbot initialOpen={chatOpenSignal > 0} openSignal={chatOpenSignal} />
        </Suspense>
      )}
    </div>
  );
});

export default Index;
