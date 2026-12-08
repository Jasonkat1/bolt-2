import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/faq")({
  head: () =>
    pageHead({
      title: "Peptide FAQ — COA, Shipping & Lab Testing",
      description:
        "Answers to common questions about Amino Fuel Labs research peptides, COA documentation, HPLC purity testing, shipping, storage, and research-use requirements.",
      canonical: "/faq",
    }),
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/FAQPage"))),
});
