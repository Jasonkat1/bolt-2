import { type RefObject, useEffect, useState } from "react";

export function useNearViewport<T extends HTMLElement>(
  ref: RefObject<T | null>,
  rootMargin = "200px 0px",
  force = false,
) {
  const [shouldMount, setShouldMount] = useState(force);

  useEffect(() => {
    if (force) {
      setShouldMount(true);
      return;
    }
    if (shouldMount || !ref.current) return;
    if (typeof window.IntersectionObserver === "undefined") {
      // Safe fallback for old browsers, without competing with first paint.
      const timer = window.setTimeout(() => setShouldMount(true), 8000);
      return () => window.clearTimeout(timer);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldMount(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0.01 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [force, ref, rootMargin, shouldMount]);

  return shouldMount;
}
