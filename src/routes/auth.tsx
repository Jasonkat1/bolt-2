import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { AuthenticatedRoute } from "@/components/appChrome";
import { pageHead } from "@/lib/staticRouteHead";

const LazyAuth = lazyRouteComponent(() => safeImport(() => import("@/pages/Auth")));

export const Route = createFileRoute("/auth")({
  head: () =>
    pageHead({
      title: "Account Sign In",
      description: "Sign in to your Amino Fuel Labs account.",
      canonical: "/auth",
      noindex: true,
    }),
  component: () => (
    <AuthenticatedRoute>
      <LazyAuth />
    </AuthenticatedRoute>
  ),
});
