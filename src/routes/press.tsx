import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/press")({
  head: () =>
    pageHead({
      title: "Press & Media Kit | Amino Fuel Labs",
      description:
        "Media kit for Amino Fuel Labs: company boilerplate, logo downloads, expert-source topics on peptide quality control, and citation-ready lab documentation.",
      canonical: "/press",
    }),
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/PressPage"))),
});
