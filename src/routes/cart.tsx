import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/cart")({
  head: () =>
    pageHead({
      title: "Shopping Cart",
      description:
        "Review your Amino Fuel Labs research peptide cart before checkout.",
      canonical: "/cart",
      noindex: true,
    }),
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/Cart"))),
});
