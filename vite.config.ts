// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/tanstack/vite";
import { PRERENDER_PATHS } from "./src/data/prerenderPaths";
import { MULTI_VARIANT_BUY_PATHS } from "./src/data/multiVariantBuyPaths";

export default defineConfig({
  vite: {
    plugins: [mcpPlugin()],
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    // Every public SEO page renders identically for every visitor (cart/auth are
    // client-side only), so they are rendered once at build time and served as
    // static HTML instead of being SSR'd on each request. The list is generated
    // from the sitemap, which contains public/indexable URLs only — private and
    // transactional routes are never included.
    // Multi-strength product pages are excluded: their static HTML is served
    // for every query string, so "?variant=" deep links would show the default
    // size in the initial HTML. These render per request instead (still edge
    // cached for query-less requests via src/server.ts).
    pages: PRERENDER_PATHS.filter(
      (path) =>
        !MULTI_VARIANT_BUY_PATHS.has(path) &&
        // Legacy-ranked canonical URLs of multi-strength products render per
        // request for the same "?variant=" reason as their /buy/ twins.
        !MULTI_VARIANT_BUY_PATHS.has(path.replace(/^\/peptides\//, "/buy/")),
    ).map((path) => ({ path })),
    prerender: { enabled: true, autoStaticPathsDiscovery: false },
  },
});
