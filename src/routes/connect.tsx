import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/connect")({
  head: () =>
    pageHead({
      title: "Connect an AI Assistant | Amino Fuel Labs",
      description:
        "Connect ChatGPT, Claude, or another AI assistant to Amino Fuel Labs to search the research peptide catalog, check promo codes, and look up orders.",
      canonical: "/connect",
    }),
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/ConnectPage"))),
});
