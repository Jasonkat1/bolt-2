import * as React from "react";

const MOBILE_BREAKPOINT = 768;

// SSR-safe initial value based on typical mobile detection
// This prevents forced reflow by not accessing window.innerWidth on initial render
const getInitialValue = (): boolean => {
  if (typeof window === 'undefined') return false;
  // Use matchMedia for initial check - no forced reflow
  return window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`).matches;
};

export function useIsMobile() {
  // Use lazy initialization to avoid forced reflow during SSR
  const [isMobile, setIsMobile] = React.useState<boolean>(() => {
    // Only access window during client-side initialization
    if (typeof window !== 'undefined') {
      return window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`).matches;
    }
    return false;
  });

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    
    // Handler for media query changes
    const onChange = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
    };
    
    mql.addEventListener("change", onChange);
    
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return isMobile;
}
