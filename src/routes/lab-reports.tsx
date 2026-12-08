import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/lab-reports")({
  head: () =>
    pageHead({
      title: "Peptide Lab Reports & COA | HPLC Purity Testing",
      description:
        "View Amino Fuel Labs peptide lab reports and Certificates of Analysis. Verify HPLC-tested purity, batch documentation, and research peptide quality records.",
      canonical: "/lab-reports",
    }),
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/LabReportsPage"))),
});
