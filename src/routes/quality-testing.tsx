import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/quality-testing")({
  head: () =>
    pageHead({
      title: "Peptide Testing & COA Documentation | Amino Fuel Labs",
      description:
        "Learn how Amino Fuel Labs documents peptide purity with HPLC, identity with mass spectrometry and lot-matched Certificates of Analysis.",
      canonical: "/quality-testing",
    }),
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/QualityTestingPage"))),
});
