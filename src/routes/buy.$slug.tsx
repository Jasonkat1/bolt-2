import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent, notFound, redirect } from "@tanstack/react-router";
import NotFound from "@/pages/NotFound";
import { normalizeSlug } from "@/utils/productSlug";
import { CANONICAL_REDIRECTS } from "@/data/canonicalRedirects";

/**
 * /buy/$slug — canonical product landing page.
 * Alias spellings 301 to the canonical slug; editorial-only slugs fall back
 * to the long-form buy guide.
 */
export const Route = createFileRoute("/buy/$slug")({
  loader: async ({ params }) => {
    const normalized = normalizeSlug(params.slug ?? "");
    const consolidated = CANONICAL_REDIRECTS[`/buy/${normalized}`];
    if (consolidated) {
      throw redirect({ href: consolidated, statusCode: 301 });
    }
    const { resolveProductRedirect } = await import("@/data/productRedirects");
    const alias = resolveProductRedirect(`/buy/${normalized}`);
    if (alias) {
      throw redirect({ href: alias, statusCode: 301 });
    }
    const [{ BUY_PAGE_SLUG_SET }, { productLandingMap }, { buildBuyRouteHead }] = await Promise.all([
      import("@/data/buyLandingPages"),
      import("@/data/productLandingRegistry"),
      import("@/lib/buyRouteHead"),
    ]);
    // Unknown slugs must be a real 404, never a soft-404 product page.
    if (!productLandingMap.has(normalized) && !BUY_PAGE_SLUG_SET.has(normalized)) {
      throw notFound();
    }
    return {
      kind: productLandingMap.has(normalized) ? "product" : "editorial",
      head: buildBuyRouteHead(normalized),
    } as const;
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
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/BuyRoute"))),
});
