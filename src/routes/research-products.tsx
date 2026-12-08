import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/research-products")({
  head: () =>
    pageHead({
      title: "All Research Products by Category | Amino Fuel Labs",
      description:
        "Browse every Amino Fuel Labs research peptide by category — metabolic, recovery, longevity, neuropeptide, immune and more. Lab-tested, COA documented.",
      canonical: "/research-products",
    }),
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/ProductDirectoryPage"))),
});
