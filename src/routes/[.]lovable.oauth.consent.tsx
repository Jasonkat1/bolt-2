import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/.lovable/oauth/consent")({
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/OAuthConsent"))),
});
