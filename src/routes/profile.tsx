import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { AuthenticatedRoute } from "@/components/appChrome";
import { pageHead } from "@/lib/staticRouteHead";

const LazyProfile = lazyRouteComponent(() => safeImport(() => import("@/pages/Profile")));

export const Route = createFileRoute("/profile")({
  head: () =>
    pageHead({
      title: "My Account",
      description: "Manage your Amino Fuel Labs account, orders, and addresses.",
      canonical: "/profile",
      noindex: true,
    }),
  component: () => (
    <AuthenticatedRoute>
      <LazyProfile />
    </AuthenticatedRoute>
  ),
});
