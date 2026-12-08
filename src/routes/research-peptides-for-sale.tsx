import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/research-peptides-for-sale")({
  head: () =>
    pageHead({
      title: "Buy Research Peptides Online | COA-Tested | Amino Fuel Labs",
      description:
        "Browse research peptides with third-party HPLC testing, lot-specific Certificates of Analysis and documented identity and purity from Amino Fuel Labs.",
      canonical: "/research-peptides-for-sale",
    }),
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/ResearchPeptides"))),
});
