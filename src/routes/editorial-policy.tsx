import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/editorial-policy")({
  head: () =>
    pageHead({
      title: "Editorial Policy | Amino Fuel Labs Research Content",
      description:
        "How Amino Fuel Labs researches, sources, reviews, dates, and corrects its peptide research content, and what we will never publish.",
      canonical: "/editorial-policy",
    }),
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/EditorialPolicyPage"))),
});
