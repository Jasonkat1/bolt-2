import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/privacy-policy")({
  head: () =>
    pageHead({
      title: "Privacy Policy",
      description:
        "Read the Amino Fuel Labs privacy policy covering the data we collect, how we use and protect it, cookies, and your privacy rights.",
      canonical: "/privacy-policy",
    }),
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/PrivacyPolicy"))),
});
