import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/wholesale")({
  head: () =>
    pageHead({
      title: "Wholesale Research Peptides Program | Amino Fuel Labs",
      description:
        "Apply for Amino Fuel Labs wholesale pricing on premium research peptides. Third-party tested, COA-backed quality, fast U.S. shipping, provider support.",
      canonical: "/wholesale",
    }),
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/Wholesale"))),
});
