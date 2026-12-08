import { useEffect } from "react";
import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
  useRouter,
} from "@tanstack/react-router";
import { HelmetProvider } from "@/lib/helmet-compat";
import type { ReactNode } from "react";
import type { ErrorComponentProps } from "@tanstack/react-router";
import "@/lib/client-bootstrap";
import { isModuleScriptFailure, reloadOnceForStaleModule } from "@/lib/client-bootstrap";
import { reportLovableError } from "@/lib/lovable-error-reporting";
import { CartProvider } from "@/contexts/CartContext";
import { GlobalBackground } from "@/components/GlobalBackground";
import { DeferredAppChrome } from "@/components/appChrome";
import NotFound from "@/pages/NotFound";
import appCss from "../styles.css?url";
import bebasFont from "@/assets/fonts/bebas-neue-400.woff2";
import interFont from "@/assets/fonts/inter-var.woff2";
import { TRACKING_ENABLED, GTM_ID, SGTM_URL } from "@/lib/trackingConfig";
import { buildReturnPolicySchema } from "@/data/commercePolicy";

const ENFORCE_PRIMARY_DOMAIN_SCRIPT = `(function(){try{var P="www.aminofuellabs.com";var l=window.location;var h=l.hostname;if(h!=="aminofuellabs.com"&&h!==P)return;if(h==="aminofuellabs.com"||l.protocol==="http:"){l.replace("https://"+P+l.pathname+l.search+l.hash);}}catch(e){}})();`;

// Google Tag Manager loaded through the Stape server-side container
// (bhs.aminofuellabs.com -> usd.stape.io). Powers the Meta pixel + CAPI.
// Single uninstall switch lives in src/lib/trackingConfig.ts.
// GTM bootstrap is deferred until after page load (idle callback) so the
// container and its tags (Meta pixel etc.) never block the main thread
// during initial render. Page-view dataLayer events queued before the
// container loads are still delivered once gtm.js initializes.
const GTM_SCRIPT = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({"gtm.start":new Date().getTime(),event:"gtm.js"});var loaded=false;function loadGTM(){if(loaded)return;loaded=true;var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!="dataLayer"?"&l="+l:"";j.async=true;j.src="${SGTM_URL}/gtm.js?id="+i+dl;f.parentNode.insertBefore(j,f)}["click","scroll","keydown","touchstart","pointerdown"].forEach(function(e){d.addEventListener(e,loadGTM,{once:true,passive:true})});function onIdle(){if(typeof w.requestIdleCallback==="function"){w.requestIdleCallback(loadGTM,{timeout:1500})}else{setTimeout(loadGTM,1)}}if(d.readyState==="complete"){setTimeout(onIdle,3e3)}else{w.addEventListener("load",function(){setTimeout(onIdle,3e3)},{once:true})}})(window,document,"script","dataLayer","${GTM_ID}");`;

const GA_SCRIPT = `var GA_ID="G-ZLJG4BRJZJ";if(GA_ID&&/^G-[A-Z0-9]+$/.test(GA_ID)){let gtag2=function(){dataLayer.push(arguments)},loadGA2=function(){if(gaLoaded)return;gaLoaded=true;var s=document.createElement("script");s.src="https://www.googletagmanager.com/gtag/js?id="+GA_ID;s.async=true;document.head.appendChild(s);gtag2("event","page_view")},onIdle2=function(){if(typeof requestIdleCallback==="function"){requestIdleCallback(loadGA2,{timeout:1500})}else{setTimeout(loadGA2,1)}};var gtag=gtag2,loadGA=loadGA2,onIdle=onIdle2;window.dataLayer=window.dataLayer||[];window.gtag=gtag2;gtag2("js",new Date);gtag2("config",GA_ID,{send_page_view:false});if(typeof requestIdleCallback==="undefined"){window.requestIdleCallback=function(cb){return setTimeout(function(){cb({didTimeout:false,timeRemaining:function(){return 50}})},1)};window.cancelIdleCallback=function(id){clearTimeout(id)}}var gaLoaded=false;["click","scroll","keydown","touchstart"].forEach(function(e){document.addEventListener(e,loadGA2,{once:true,passive:true})});if(document.readyState==="complete"){setTimeout(onIdle2,3e3)}else{window.addEventListener("load",function(){setTimeout(onIdle2,3e3)},{once:true})}}`;

const GLOBAL_SCHEMA = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://www.aminofuellabs.com/#organization",
      name: "Amino Fuel Labs",
      url: "https://www.aminofuellabs.com/",
      logo: { "@type": "ImageObject", url: "https://www.aminofuellabs.com/logo-google.png" },
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "customer service",
          email: "info@aminofuellabs.com",
          availableLanguage: "English",
          areaServed: "US",
        },
      ],
      sameAs: ["https://x.com/AminoFuelLabs"],
      hasMerchantReturnPolicy: buildReturnPolicySchema(),
    },
    {
      "@type": "WebSite",
      "@id": "https://www.aminofuellabs.com/#website",
      name: "Amino Fuel Labs",
      url: "https://www.aminofuellabs.com/",
      publisher: { "@id": "https://www.aminofuellabs.com/#organization" },
      inLanguage: "en-US",
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: "https://www.aminofuellabs.com/research-peptides-for-sale?q={search_term_string}" },
        "query-input": "required name=search_term_string",
      },
    },
  ],
});

const PENDING_CTA_SCRIPT = `(function(){try{window.__aflPendingCta=null;document.addEventListener('click',function(e){if(window.__aflHydrated)return;var t=e.target&&e.target.closest?e.target.closest('[data-cta]'):null;if(!t)return;window.__aflPendingCta={cta:t.getAttribute('data-cta'),path:location.pathname,at:Date.now()};},true);}catch(e){}})();`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0, maximum-scale=5.0" },
      { name: "author", content: "Amino Fuel Labs" },
      { name: "language", content: "en" },
      { name: "rating", content: "general" },
      { name: "distribution", content: "global" },
      { name: "coverage", content: "Worldwide" },
      { name: "target", content: "researchers, laboratory professionals" },
      { name: "HandheldFriendly", content: "True" },
      { name: "MobileOptimized", content: "320" },
      { name: "designer", content: "Amino Fuel Labs" },
      { name: "copyright", content: "Amino Fuel Labs 2026" },
      { name: "reply-to", content: "support@aminofuellabs.com" },
      { name: "owner", content: "Amino Fuel Labs" },
      { name: "url", content: "https://www.aminofuellabs.com" },
      { name: "identifier-URL", content: "https://www.aminofuellabs.com" },
      { name: "category", content: "Research Peptides" },
      { property: "og:site_name", content: "Amino Fuel Labs" },
      { property: "og:locale", content: "en_US" },
      { property: "og:logo", content: "https://www.aminofuellabs.com/logo-google.png" },
      { name: "twitter:site", content: "@AminoFuelLabs" },
      { name: "twitter:creator", content: "@AminoFuelLabs" },
      { name: "twitter:domain", content: "aminofuellabs.com" },
      { name: "msapplication-square150x150logo", content: "https://www.aminofuellabs.com/logo-google.png" },
      { name: "msapplication-square310x310logo", content: "https://www.aminofuellabs.com/logo-google.png" },
      { name: "google-site-verification", content: "tiLgiTZKVals_dfogOSyZyJIrK-tP-GK67Me0zvOQok" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "Amino Fuel Labs" },
      { name: "application-name", content: "Amino Fuel Labs" },
      { name: "theme-color", content: "#000000" },
      { name: "format-detection", content: "telephone=no" },
      { name: "msapplication-TileColor", content: "#000000" },
      { name: "msapplication-TileImage", content: "/favicon.png" },
      { name: "msapplication-config", content: "/browserconfig.xml" },
      { httpEquiv: "X-Content-Type-Options", content: "nosniff" },
      { name: "referrer", content: "strict-origin-when-cross-origin" },
      { name: "geo.region", content: "US-FL" },
      { name: "geo.placename", content: "Fort Lauderdale, Florida" },
      { name: "ICBM", content: "26.1224, -80.1373" },
      { name: "geo.position", content: "26.1224;-80.1373" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "dns-prefetch", href: "//judoxnttysfrdhiqoups.supabase.co" },
      ...(TRACKING_ENABLED
        ? [{ rel: "preconnect", href: SGTM_URL, crossOrigin: "anonymous" as const }]
        : []),
      { rel: "preload", href: bebasFont, as: "font", type: "font/woff2", crossOrigin: "anonymous", fetchPriority: "high" },
      { rel: "preload", href: interFont, as: "font", type: "font/woff2", crossOrigin: "anonymous", fetchPriority: "high" },
      { rel: "sitemap", type: "application/xml", href: "/sitemap.xml" },
      { rel: "manifest", href: "/site.webmanifest" },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", type: "image/png", sizes: "96x96", href: "/favicon-96x96.png" },
      { rel: "icon", type: "image/png", sizes: "512x512", href: "/web-app-manifest-512x512.png" },
      { rel: "icon", type: "image/png", sizes: "192x192", href: "/web-app-manifest-192x192.png" },
      { rel: "shortcut icon", href: "/favicon.ico" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
      { rel: "mask-icon", href: "/favicon-96x96.png", color: "#000000" },
    ],
    scripts: [
      { children: ENFORCE_PRIMARY_DOMAIN_SCRIPT },
      ...(TRACKING_ENABLED ? [{ children: GTM_SCRIPT }] : []),
      { children: PENDING_CTA_SCRIPT },
      { children: GA_SCRIPT },
      { type: "application/ld+json", "data-static": "1", children: GLOBAL_SCHEMA } as never,
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: () => <NotFound />,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" prefix="og: https://ogp.me/ns#" suppressHydrationWarning>
      <head><HeadContent /></head>
      <body>
        {TRACKING_ENABLED && (
          <noscript>
            <iframe
              src={`${SGTM_URL}/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
              title="Google Tag Manager"
            />
          </noscript>
        )}
        <div id="root">{children}</div>
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <HelmetProvider>
      <CartProvider>
        <DeferredAppChrome />
        <GlobalBackground />
        <Outlet />
      </CartProvider>
    </HelmetProvider>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  useEffect(() => {
    if (error instanceof Error && isModuleScriptFailure(error)) { reloadOnceForStaleModule(); return; }
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-6">
        <h1 className="text-3xl font-display text-foreground">This page didn't load</h1>
        <p className="text-muted-foreground">Something went wrong while loading this page. You can try again or head back to the homepage.</p>
        <div className="flex items-center justify-center gap-4">
          <button type="button" className="px-6 py-3 rounded-md bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity" onClick={() => { router.invalidate(); reset(); }}>Try again</button>
          <a href="/" className="px-6 py-3 rounded-md border border-border text-foreground font-semibold hover:bg-muted transition-colors">Go home</a>
        </div>
      </div>
    </div>
  );
}
