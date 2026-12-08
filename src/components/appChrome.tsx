// ported from src/App.tsx — shared shell pieces used by the generated routes.
import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";

// Defer toast components until needed (interaction-based)
const Toaster = lazy(() => import("@/components/ui/toaster").then((m) => ({ default: m.Toaster })));

// Lazy auth context — only mounted on routes that need it
const AuthProvider = lazy(() => import("@/contexts/AuthContext").then((m) => ({ default: m.AuthProvider })));

// Minimal fallback - no layout shift
export const MinimalFallback = () => <div className="min-h-screen bg-background" />;

// Route-aware fallback: renders the destination page's H1 immediately so LCP
// fires as soon as the React root mounts, instead of waiting for the lazy
// route chunk to download and parse (critical on throttled mobile networks).
const LCP_H1_BY_PATH: Record<string, string> = {
  "/shop": "Buy Research Peptides Online",
  "/shop-by-peptide": "Buy Research Peptides Online",
  "/research-peptides-for-sale": "Buy Research Peptides Online",
  "/buy/tirzepatide": "Buy Tirzepatide Online",
  "/buy/retatrutide": "Retatrutide Peptide",
  "/buy/bpc-157": "BPC-157 Peptide",
  "/buy/tb-500": "TB-500 Peptide",
  "/buy/ghk-cu": "Buy GHK-Cu Online",
  "/buy/aod-9604": "Buy AOD-9604 Online",
  "/buy/nad-plus": "Buy NAD+ Online",
  "/buy/5-amino-1mq": "Buy 5-Amino-1MQ Online",
};

export const RouteFallback = () => {
  const pathname = typeof window !== "undefined" ? window.location.pathname : "";
  const heading = LCP_H1_BY_PATH[pathname];
  if (!heading) return <MinimalFallback />;
  return (
    <div className="min-h-screen bg-background">
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="afl-h1-space text-4xl md:text-6xl font-display text-foreground mb-6">
            {heading}
          </h1>
        </div>
      </div>
    </div>
  );
};

export const AuthenticatedRoute = ({ children }: { children: ReactNode }) => (
  <Suspense fallback={<MinimalFallback />}>
    <AuthProvider>{children}</AuthProvider>
  </Suspense>
);

export const DeferredAppChrome = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const mount = () => setMounted(true);
    const events = ["pointerdown", "keydown"] as const;
    events.forEach((event) => window.addEventListener(event, mount, { once: true, passive: true }));
    const id = window.setTimeout(mount, 8000);

    return () => {
      events.forEach((event) => window.removeEventListener(event, mount));
      window.clearTimeout(id);
    };
  }, []);

  if (!mounted) return null;

  return (
    <Suspense fallback={null}>
      <Toaster />
    </Suspense>
  );
};
