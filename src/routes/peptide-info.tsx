import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";
import benefitsInfographic from "@/assets/images/peptide-product-knowledge-v4.webp.asset.json";

export const Route = createFileRoute("/peptide-info")({
  head: () => {
    const base = pageHead({
      title: "What Are Peptides? Purity & COA Guide",
      description:
        "Peptides explained simply: peptides vs proteins, the 5 research classes, how to read an HPLC purity COA, and correct storage and reconstitution.",
      canonical: "/peptide-info",
    });
    return {
      ...base,
      links: [
        ...(base.links ?? []),
        {
          rel: "preload",
          as: "image",
          href: benefitsInfographic.url,
          type: "image/webp",
          fetchPriority: "high",
        },
      ],
    };
  },
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/PeptideInfoPage"))),
});
