import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/refund-policy")({
  head: () =>
    pageHead({
      title: "Refund & Return Policy",
      description:
        "Review the Amino Fuel Labs 15-day return policy for unopened research products and claims for defective, damaged, or incorrect items.",
      canonical: "/refund-policy",
    }),
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/RefundPolicy"))),
});
