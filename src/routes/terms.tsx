import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/terms")({
  head: () =>
    pageHead({
      title: "Terms of Service",
      description:
        "Read the Amino Fuel Labs terms of service for research-use-only products, ordering, shipping, returns, compliance, and customer responsibilities.",
      canonical: "/terms",
    }),
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/Terms"))),
});
