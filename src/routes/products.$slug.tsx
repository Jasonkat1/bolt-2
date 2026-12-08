import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import NotFound from "@/pages/NotFound";

/** Legacy /products/:slug URLs → canonical /peptides/:slug (single-hop 301). */
export const Route = createFileRoute("/products/$slug")({
  beforeLoad: async ({ params }) => {
    const { resolveLegacyProductPath } = await import("@/data/productRedirects");
    const target = resolveLegacyProductPath(params.slug);
    if (target) {
      throw redirect({ href: target, statusCode: 301 });
    }
    const { BUY_PAGE_SLUG_SET } = await import("@/data/buyLandingPages");
    if (BUY_PAGE_SLUG_SET.has(params.slug)) {
      throw redirect({ href: `/buy/${params.slug}`, statusCode: 301 });
    }
    throw notFound();
  },
  notFoundComponent: NotFound,
});
