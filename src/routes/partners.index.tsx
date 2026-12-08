import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";

export const Route = createFileRoute("/partners/")({
  head: () =>
    pageHead({
      title: "Partner With Amino Fuel Labs — Guest Posts, Podcasts, Media",
      description:
        "Five ways to partner with Amino Fuel Labs: guest post contributions, podcast guesting, HARO source quotes, Reddit AMAs, and Quora expert answers.",
      canonical: "/partners",
    }),
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/partners/PartnersIndex"))),
});
