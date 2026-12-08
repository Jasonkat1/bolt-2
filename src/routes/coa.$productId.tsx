import { safeImport } from "@/lib/safeImport";
import { createFileRoute, lazyRouteComponent, notFound } from "@tanstack/react-router";
import { pageHead } from "@/lib/staticRouteHead";
import NotFound from "@/pages/NotFound";
import { getLotPurity } from "@/data/lotPurity";

/**
 * The three Retatrutide strengths share a product name root, so their COA
 * pages need strength- and lot-specific descriptions to stay unique.
 */
const COA_DESCRIPTIONS: Record<number, string> = {
  12: "Retatrutide 10mg (LY3437943) Certificate of Analysis: lot-matched HPLC purity ≥99.5% with mass-spec identity confirmation. Third-party tested research peptide, laboratory use only.",
  13: "Retatrutide 30mg (LY3437943) Certificate of Analysis: lot-matched HPLC purity ≥99.5% plus mass-spec identity data for the 30mg high-capacity vial. Research use only.",
  39: "Retatrutide 50mg (LY3437943) Certificate of Analysis: lot-matched HPLC purity ≥99% with mass-spec identity confirmation for the 50mg extended-protocol vial. Research use only.",
};

export const Route = createFileRoute("/coa/$productId")({
  loader: async ({ params }) => {
    const id = parseInt(params.productId, 10);
    const { products } = await import("@/data/products");
    const product = Number.isFinite(id) ? products.find((candidate) => candidate.id === id) : undefined;
    // Unknown / non-numeric COA ids must be a real HTTP 404, not a blank page.
    if (!product) {
      throw notFound();
    }
    return product;
  },
  head: ({ loaderData: product }) => {
    if (!product) {
      return pageHead({ title: "Certificate of Analysis", noindex: true });
    }
    return pageHead({
      title: `${product.name} Certificate of Analysis`,
      // COA pages never reuse the product page's meta description — each one
      // describes the lot documentation, not the product listing.
      description:
        (getLotPurity(product.id, product.purity).status === "verified"
          ? COA_DESCRIPTIONS[product.id]
          : undefined) ||
        (getLotPurity(product.id, product.purity).status === "verified"
          ? `Certificate of Analysis for ${product.name}: lot-matched third-party HPLC purity of ${product.hplcPurity ?? product.purity} with mass-spectrometry identity confirmation. Laboratory research use only.`
          : // No measured purity is asserted while the lot value is unresolved.
            `Certificate of Analysis for ${product.name}: lot-matched third-party testing record with mass-spectrometry identity confirmation. Laboratory research use only.`),
      canonical: `/coa/${product.id}`,
      type: "product",
    });
  },
  notFoundComponent: NotFound,
  component: lazyRouteComponent(() => safeImport(() => import("@/pages/COAPage"))),
});
