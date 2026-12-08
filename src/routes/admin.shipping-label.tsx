import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/admin/shipping-label")({
  head: () => pageHead({ title: "Admin — Shipping Label", noindex: true }),
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/admin/ShippingLabelPreview"))),
});
