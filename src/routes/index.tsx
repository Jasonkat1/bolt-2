import { createFileRoute } from "@tanstack/react-router";
import Index from "@/pages/Index";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/")({
  head: () => pageHead({
    title: "Research Peptide Supplier & Lot-Matched COAs | Amino Fuel Labs",
    description: "Shop research peptides from Amino Fuel Labs. Compare vial sizes, current pricing, lot-matched COAs and HPLC purity documentation for laboratory research.",
    canonical: "/",
    type: "website",
  }),
  component: Index,
});
