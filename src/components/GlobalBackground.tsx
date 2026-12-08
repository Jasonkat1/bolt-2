import { useEffect, useState } from "react";
import { useLocation } from "@/lib/router-compat";


/**
 * Renders the homepage hero image as a soft, fixed background on every page.
 * Loaded lazily so it never blocks first paint.
 */
export const GlobalBackground = () => {
  const [bg, setBg] = useState<string | null>(null);
  const { pathname } = useLocation();
  const hideOnRoutes = ["/cart", "/checkout", "/coa"];
  const hidden = pathname === "/" || hideOnRoutes.some((p) => pathname.startsWith(p));

  useEffect(() => {
    if (hidden) return;
    let cancelled = false;
    const load = () => {
      import("@/assets/hero-vials.webp").then((m) => {
        if (!cancelled) setBg(m.default);
      });
    };
    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      const id = (window as any).requestIdleCallback(load, { timeout: 2000 });
      return () => {
        cancelled = true;
        (window as any).cancelIdleCallback?.(id);
      };
    }
    const id = setTimeout(load, 800);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [hidden]);

  if (!bg || hidden) return null;
  return (
    <div
      className="fixed inset-0 bg-cover bg-center bg-no-repeat pointer-events-none z-0 afl-global-background"
      style={{ backgroundImage: `url(${bg})` }}
      aria-hidden="true"
    />
  );
};
