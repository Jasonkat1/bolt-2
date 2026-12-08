import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

const FALLBACK_HEAD = pageHead({
  title: "Peptide Research Library | Amino Fuel Labs",
  description:
    "Explore Amino Fuel Labs research references covering peptide identity, analytical documentation, molecular information and laboratory research context.",
  canonical: "/learn",
});

export const Route = createFileRoute("/learn/")({
  // Loaded on demand so the library dataset never ships in the homepage bundle.
  loader: async () => {
    const { buildLibraryIndexHead } = await import("@/lib/learnRouteHead");
    return { head: buildLibraryIndexHead() };
  },
  head: ({ loaderData }) => loaderData?.head ?? FALLBACK_HEAD,
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/learn/LibraryIndexPage"))),
});
