import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent, notFound } from "@tanstack/react-router";
import NotFound from "@/pages/NotFound";
import { pageHead } from "@/lib/staticRouteHead";

/**
 * /research-peptides/:category — data-driven category hub.
 * Hub data is imported inside the loader so the category registry stays out of
 * the initial bundle for every other route.
 */
export const Route = createFileRoute("/research-peptides/$category")({
  loader: async ({ params }) => {
    const { getCategoryHub } = await import("@/data/categoryHubs");
    const hub = getCategoryHub(params.category);
    if (!hub) throw notFound();
    return { slug: hub.slug, title: hub.title, description: hub.description };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Category Not Found | Amino Fuel Labs" },
          { name: "robots", content: "noindex,nofollow" },
        ],
      };
    }
    return pageHead({
      title: loaderData.title,
      description: loaderData.description,
      canonical: `/research-peptides/${loaderData.slug}`,
    });
  },
  notFoundComponent: NotFound,
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/CategoryHubPage"))),
});
