import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { AuthenticatedRoute } from "@/components/appChrome";
import { pageHead } from "@/lib/staticRouteHead";

const LazySalesReports = lazyRouteComponent(() => safeImport(() => import("@/pages/admin/SalesReports")));

export const Route = createFileRoute("/admin/sales-reports")({
  head: () => pageHead({ title: "Admin — Sales Reports", noindex: true }),
  component: () => (
    <AuthenticatedRoute>
      <LazySalesReports />
    </AuthenticatedRoute>
  ),
});
