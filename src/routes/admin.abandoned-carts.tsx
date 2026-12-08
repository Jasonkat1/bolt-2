import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { AuthenticatedRoute } from "@/components/appChrome";
import { pageHead } from "@/lib/staticRouteHead";

const LazyReport = lazyRouteComponent(() => safeImport(() => import("@/pages/admin/AbandonedCarts")));

export const Route = createFileRoute("/admin/abandoned-carts")({
  head: () => pageHead({ title: "Admin — Unfinished Carts", noindex: true }),
  component: () => (
    <AuthenticatedRoute>
      <LazyReport />
    </AuthenticatedRoute>
  ),
});
