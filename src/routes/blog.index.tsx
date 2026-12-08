import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/blog/")({
  loader: async () => {
    const { listDbBlogPosts } = await import("@/lib/dbBlogPosts");
    const dbPosts = await listDbBlogPosts();
    return { dbPosts };
  },
  head: () =>
    pageHead({
      title: "Peptide Research Blog & Scientific Guides",
      description:
        "Expert peptide research articles on BPC-157, TB-500, Retatrutide, GHK-Cu, Tirzepatide & MOTS-c. Scientific guides for 99%+ purity research.",
      canonical: "/blog",
    }),
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/Blog"))),
});
