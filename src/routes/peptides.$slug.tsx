import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent, notFound, redirect } from "@tanstack/react-router";
import NotFound from "@/pages/NotFound";

/**
 * /peptides/:slug — the canonical product landing page (pre-migration URLs).
 *
 * Every catalog product is served here with a self-referencing canonical.
 * Alias spellings (e.g. /peptides/nad) 301 to their canonical /peptides/ URL;
 * anything unknown falls through to the redirect map.
 */
export const Route = createFileRoute("/peptides/$slug")({
  loader: async ({ params }) => {
    const { productLandingMap } = await import("@/data/productLandingRegistry");
    if (productLandingMap.has(params.slug)) {
      const { buildBuyRouteHead } = await import("@/lib/buyRouteHead");
      return { kind: "product" as const, head: buildBuyRouteHead(params.slug) };
    }
    const { resolveLegacyProductPath } = await import("@/data/productRedirects");
    const alias = resolveLegacyProductPath(params.slug);
    if (alias) {
      throw redirect({ href: alias, statusCode: 301 });
    }
    // Editorial-only guides still live under /buy/; anything else is a real 404.
    const { BUY_PAGE_SLUG_SET } = await import("@/data/buyLandingPages");
    if (BUY_PAGE_SLUG_SET.has(params.slug)) {
      throw redirect({ href: `/buy/${params.slug}`, statusCode: 301 });
    }
    throw notFound();
  },
  head: ({ loaderData }) => {
    const head = loaderData?.head;
    if (!head) {
      return {
        meta: [
          { title: "Page Not Found | Amino Fuel Labs" },
          { name: "robots", content: "noindex,nofollow" },
        ],
      };
    }
    return { meta: head.meta, links: head.links, scripts: head.scripts };
  },
  notFoundComponent: NotFound,
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/BuyProductLandingPage"))),
});
