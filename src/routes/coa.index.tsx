import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/coa/")({
  head: () =>
    pageHead({
      title: "Peptide Certificates of Analysis (COA) | Amino Fuel Labs",
      description:
        "Browse Certificates of Analysis for Amino Fuel Labs research peptides. Verify HPLC purity, batch numbers, and third-party lab documentation for every lot.",
      canonical: "/coa",
    }),
  component: lazyRouteComponent(() =>
    safeImport(() => import("@/pages/COADirectoryPage")),
  ),
});
