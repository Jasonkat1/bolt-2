import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { DailyDealBanner } from "@/components/DailyDealBanner";
import { Header } from "@/components/Header";
import { isCrawler } from "@/lib/ageGate";

const WelcomePromo = lazy(() =>
  import("@/components/WelcomePromo").then((module) => ({
    default: module.WelcomePromo,
  })),
);

interface SearchLandingPromotionsProps {
  children: (announcementVisible: boolean) => ReactNode;
  showWelcomePromo?: boolean;
}

export function SearchLandingPromotions({
  children,
  showWelcomePromo = true,
}: SearchLandingPromotionsProps) {
  const [announcementVisible, setAnnouncementVisible] = useState(false);
  const [welcomeVisible, setWelcomeVisible] = useState(false);

  useEffect(() => {
    if (isCrawler()) return;

    try {
      setAnnouncementVisible(
        sessionStorage.getItem("daily-deal-banner-dismissed") !== "true",
      );
      setWelcomeVisible(
        showWelcomePromo &&
          sessionStorage.getItem("welcome-promo-dismissed") !== "true",
      );
    } catch {
      setAnnouncementVisible(true);
      setWelcomeVisible(showWelcomePromo);
    }
  }, [showWelcomePromo]);

  return (
    <>
      {announcementVisible && (
        <DailyDealBanner onDismiss={() => setAnnouncementVisible(false)} />
      )}
      {welcomeVisible && (
        <Suspense fallback={null}>
          <WelcomePromo initialOpen />
        </Suspense>
      )}
      <Header announcementOffset={announcementVisible} />
      {children(announcementVisible)}
    </>
  );
}