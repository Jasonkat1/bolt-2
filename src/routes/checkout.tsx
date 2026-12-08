import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { AuthenticatedRoute } from "@/components/appChrome";
import { pageHead } from "@/lib/staticRouteHead";

const LazyCheckout = lazyRouteComponent(() => safeImport(() => import("@/pages/Checkout")));

export const Route = createFileRoute("/checkout")({
  head: () =>
    pageHead({
      title: "Secure Checkout",
      description: "Complete your Amino Fuel Labs research peptide order securely.",
      canonical: "/checkout",
      noindex: true,
    }),
  component: () => (
    <AuthenticatedRoute>
      <LazyCheckout />
    </AuthenticatedRoute>
  ),
});
