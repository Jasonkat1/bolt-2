import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead({
      title: "About Amino Fuel Labs — 99%+ HPLC Peptides, COA on Every Lot",
      description:
        "Who we are: US-based research peptide supplier with 99%+ HPLC purity, lot-matched third-party COAs, and same-day US dispatch before 2 PM ET.",
      canonical: "/about",
    }),
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/AboutPage"))),
});
