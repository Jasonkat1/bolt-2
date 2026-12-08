import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/admin/phone-export")({
  head: () => pageHead({ title: "Admin — Phone Export", noindex: true }),
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/admin/PhoneExport"))),
});
