import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent, notFound, redirect } from "@tanstack/react-router";
import { CANONICAL_REDIRECTS } from "@/data/canonicalRedirects";
import NotFound from "@/pages/NotFound";

const NOT_FOUND_HEAD = {
  meta: [
    { title: "Reference Not Found | Amino Fuel Labs" },
    { name: "robots", content: "noindex,nofollow" },
  ],
};

export const Route = createFileRoute("/learn/$slug")({
  // Library data is imported on demand so it stays out of the initial bundle.
  loader: async ({ params }) => {
    const consolidated = CANONICAL_REDIRECTS[`/learn/${params.slug}`];
    if (consolidated) {
      throw redirect({ href: consolidated, statusCode: 301 });
    }
    const [{ getLibraryEntry }, { buildLibraryEntryHead }] = await Promise.all([
      import("@/data/researchLibrary"),
      import("@/lib/learnRouteHead"),
    ]);
    const entry = getLibraryEntry(params.slug);
    if (!entry) throw notFound();
    return { head: buildLibraryEntryHead(entry) };
  },
  head: ({ loaderData }) => loaderData?.head ?? NOT_FOUND_HEAD,
  notFoundComponent: NotFound,
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/learn/LibraryEntryPage"))),
});
