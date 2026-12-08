import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/embed/reconstitution-calculator")({
  head: () =>
    pageHead({
      title: "Peptide Reconstitution Calculator (Embed) | Amino Fuel Labs",
      description:
        "Embeddable peptide reconstitution calculator: convert vial mass and diluent volume into mg/mL and U-100 syringe units for lab reference.",
      canonical: "/reconstitution-guide",
      noindex: true,
    }),
  component: lazyRouteComponent(() =>
    safeImport(() => import("@/pages/EmbedReconstitutionCalculator")),
  ),
});
