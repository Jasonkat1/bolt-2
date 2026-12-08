import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { AuthenticatedRoute } from "@/components/appChrome";
import { pageHead } from "@/lib/staticRouteHead";

const LazyOutreach = lazyRouteComponent(() => safeImport(() => import("@/pages/admin/Outreach")));

export const Route = createFileRoute("/admin/outreach")({
  head: () => pageHead({ title: "Admin — Outreach", noindex: true }),
  component: () => (
    <AuthenticatedRoute>
      <LazyOutreach />
    </AuthenticatedRoute>
  ),
});
