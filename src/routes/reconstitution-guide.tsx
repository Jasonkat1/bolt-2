import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/reconstitution-guide")({
  head: () =>
    pageHead({
      title: "Peptide Reconstitution Calculator & Guide | Amino Fuel Labs",
      description:
        "Free peptide reconstitution calculator and step-by-step guide: mix lyophilized research peptides with bacteriostatic water and convert mg/mL to syringe units.",
      canonical: "/reconstitution-guide",
    }),
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/ReconstitutionGuide"))),
});
