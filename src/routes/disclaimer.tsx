import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/disclaimer")({
  head: () =>
    pageHead({
      title: "Research Use Disclaimer",
      description:
        "Review Amino Fuel Labs research-use-only disclaimer, product limitations, compliance responsibilities, and no-medical-claims policy.",
      canonical: "/disclaimer",
    }),
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/Disclaimer"))),
});
