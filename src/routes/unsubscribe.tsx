import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/unsubscribe")({
  head: () =>
    pageHead({
      title: "Unsubscribe from Emails",
      description:
        "Manage your Amino Fuel Labs email preferences or unsubscribe from cart reminder and promotional emails at any time. Changes apply immediately.",
      canonical: "/unsubscribe",
      noindex: true,
    }),
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/UnsubscribePage"))),
});
