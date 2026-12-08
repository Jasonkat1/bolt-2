// Route prefetchers — called on mouseEnter to load chunks before click.
// These must stay in sync with the lazy() declarations in App.tsx.

const prefetchers: Record<string, () => Promise<unknown>> = {
  "/cart": () => import("@/pages/Cart"),
  "/checkout": () => import("@/pages/Checkout"),
  "/coa": () => import("@/pages/COAPage"),
  "/auth": () => import("@/pages/Auth"),
  "/blog": () => import("@/pages/Blog"),
  "/terms": () => import("@/pages/Terms"),
  "/disclaimer": () => import("@/pages/Disclaimer"),
  "/research-peptides-for-sale": () => import("@/pages/ResearchPeptides"),
  "/lab-reports": () => import("@/pages/LabReportsPage"),
  "/peptide-info": () => import("@/pages/PeptideInfoPage"),
  "/about": () => import("@/pages/AboutPage"),
  "/faq": () => import("@/pages/FAQPage"),
  "/partners": () => import("@/pages/partners/PartnersIndex"),
};

/** Prefetch the JS chunk for a given route path on mouseEnter. */
export function prefetchRoute(path: string) {
  const cleanPath = path.split("#")[0];

  // Exact match
  const exact = prefetchers[cleanPath];
  if (exact) {
    exact().catch(() => {});
    return;
  }

  // Dynamic routes — fall back to generic page chunks
  if (cleanPath.startsWith("/blog/")) {
    import("@/pages/BlogPost").catch(() => {});
    return;
  }
  if (cleanPath.startsWith("/buy/")) {
    import("@/pages/BuyProductLandingPage").catch(() => {});
    return;
  }

  if (cleanPath.startsWith("/partners/")) {
    import("@/pages/partners/PartnerLanding").catch(() => {});
    return;
  }
  if (cleanPath.startsWith("/coa/")) {
    import("@/pages/COAPage").catch(() => {});
    return;
  }
}
