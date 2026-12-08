import { useState, useEffect } from "react";
import { Link } from "@/lib/router-compat";
import { X, Zap } from "lucide-react";
import { SITE_FACTS } from "@/data/siteFacts";

interface DailyDealBannerProps {
  message?: string;
  ctaText?: string;
  ctaLink?: string;
  storageKey?: string;
  onDismiss?: () => void;
}

const DEFAULT_MESSAGE = [
  "Lot-Matched COAs · Every Batch Tested",
  "Same-Day Dispatch on Orders by 2PM ET",
  "USA Shipped",
  `Free Shipping on Orders Over $${SITE_FACTS.freeShippingThresholdUSD}`,
  "99%+ Purity — HPLC + Mass Spec",
  "Endotoxin Tested",
].join(" ◆ ");
const DEFAULT_CTA_TEXT = "";
const DEFAULT_CTA_LINK = "/research-peptides-for-sale";
const DEFAULT_STORAGE_KEY = "daily-deal-banner-dismissed";

export function DailyDealBanner({
  message = DEFAULT_MESSAGE,
  ctaText = DEFAULT_CTA_TEXT,
  ctaLink = DEFAULT_CTA_LINK,
  storageKey = DEFAULT_STORAGE_KEY,
  onDismiss,
}: DailyDealBannerProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const dismissed = sessionStorage.getItem(storageKey) === "true";
      setIsVisible(!dismissed);
    } catch {
      setIsVisible(true);
    }
  }, [storageKey]);

  const handleDismiss = () => {
    setIsVisible(false);
    try {
      sessionStorage.setItem(storageKey, "true");
    } catch {
      /* storage unavailable */
    }
    onDismiss?.();
  };

  if (!isVisible) return null;

  const marqueeItem = `${message}${ctaText ? ` ◆ ${ctaText}` : ""} ◆ `;
  const repeats = 8;

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[60] h-9 bg-primary text-primary-foreground overflow-hidden border-b border-primary/30 afl-deal-banner"
      role="banner"
      aria-label="Research and shipping announcements"
    >
      <Link
        to={ctaLink}
        className="absolute inset-0 z-[65]"
        aria-label={ctaText ? `${message} — ${ctaText}` : message}
      />
      <div className="absolute inset-0 flex items-center">
        <div
          className="flex whitespace-nowrap animate-scroll-x will-change-transform motion-reduce:animate-none afl-deal-scroll"
        >
          {Array.from({ length: repeats }).map((_, i) => (
            <span
              key={i}
              className="inline-flex items-center px-4 text-xs font-bold tracking-widest uppercase"
            >
              <Zap className="w-3.5 h-3.5 mr-2 fill-current shrink-0" aria-hidden="true" />
              {marqueeItem}
            </span>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={handleDismiss}
        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10 transition-colors z-[70]"
        aria-label="Dismiss announcement banner"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
