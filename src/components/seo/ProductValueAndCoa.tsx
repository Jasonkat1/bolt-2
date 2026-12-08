import { memo } from "react";
import { Link } from "@/lib/router-compat";
import { hasUnresolvedComposition } from "@/data/unresolvedComposition";
import { productCanonicalPath } from "@/data/productLandingRegistry";

/**
 * Compact search-intent block for /buy/:slug pages:
 *   1. Sizes + price-per-mg table (answers "price" / "for sale" queries)
 *   2. COA & lot verification links (answers "COA" / "lab tested" queries)
 *
 * All values are derived from existing product data — no new claims.
 */

export interface ValueVariant {
  label: string;
  price: number;
  priceLabel: string;
  inStock: boolean;
  id?: number;
  coaUrl?: string;
}

/** Extract milligram strength from a variant label such as "30mg". */
function mgFromLabel(label: string): number | null {
  // Only a single explicit mg quantity supports this calculation. Keep
  // IU, blends and multi-vial packages visible without guessing their mass.
  const match = /^(\d+(?:\.\d+)?)\s*mg$/i.exec(label.trim());
  if (!match) return null;
  const mg = Number(match[1]);
  return Number.isFinite(mg) && mg > 0 ? mg : null;
}

function perMg(price: number, mg: number) {
  return `$${(price / mg).toFixed(2)} / mg`;
}

function comparisonLabel(value: number, baseline: number): string {
  const shownValue = Number(value.toFixed(2));
  const shownBaseline = Number(baseline.toFixed(2));
  return shownValue < shownBaseline
    ? "a lower"
    : shownValue > shownBaseline
      ? "a higher"
      : "the same";
}

/** Optional per-product editorial links, used where related pages exist. */
const RELATED_READING: Record<string, { to: string; label: string }[]> = {
  retatrutide: [
    { to: "/peptides/tirzepatide", label: "Buy Tirzepatide (research grade)" },
    { to: "/retatrutide-vs-tirzepatide", label: "Retatrutide vs Tirzepatide" },
    {
      to: "/blog/single-dual-triple-agonist-research-comparison",
      label: "Single, dual and triple agonist research comparison",
    },
    { to: "/retatrutide-cost-per-mg", label: "Retatrutide cost per mg" },
  ],
  tirzepatide: [
    { to: "/peptides/retatrutide", label: "Buy Retatrutide (research grade)" },
    { to: "/retatrutide-vs-tirzepatide", label: "Retatrutide vs Tirzepatide" },
  ],
  "bpc-157": [
    { to: "/learn/bpc-157", label: "BPC-157 research reference" },
    { to: "/peptides/tb-500", label: "TB-500 research material" },
    { to: "/peptides/ghk-cu", label: "GHK-Cu research material" },
  ],
  "ghk-cu": [
    {
      to: "/blog/ghk-cu-collagen-fibroblast-research",
      label: "Explore GHK-Cu and collagen research",
    },
  ],
  "mots-c": [
    {
      to: "/blog/mots-c-cellular-stress-mitochondrial-communication",
      label: "Read about MOTS-C and cellular stress",
    },
  ],
};

const COA_LINKS = [
  { to: "/lab-reports", label: "All third-party lab reports" },
  { to: "/quality-testing", label: "How our quality testing works" },
  {
    to: "/learn/how-to-read-a-certificate-of-analysis",
    label: "How to read a Certificate of Analysis",
  },
];

export const ProductValueAndCoa = memo(function ProductValueAndCoa({
  slug,
  displayName,
  coaUrl,
  purity,
  variants,
  selectedVariantId,
}: {
  slug: string;
  displayName: string;
  coaUrl: string;
  purity?: string;
  variants: ValueVariant[];
  selectedVariantId?: number;
}) {
  const rows = variants.map((v) => ({ ...v, mg: mgFromLabel(v.label) }));

  const related = RELATED_READING[slug] ?? [];
  const retatrutide10 =
    slug === "retatrutide" ? rows.find((row) => row.mg === 10) : undefined;
  const retatrutide30 =
    slug === "retatrutide" ? rows.find((row) => row.mg === 30) : undefined;

  // A cost-per-mg figure is only meaningful when the total milligrams in the
  // vial are confirmed; blends with unverified composition omit the column.
  const showCostPerMg =
    !hasUnresolvedComposition(slug) && rows.some((row) => row.mg !== null);
  const showVariantLinks = rows.length > 1;

  return (
    <>
      {rows.length > 0 && (
        <section
          className="container mx-auto px-4 mt-12 max-w-4xl"
          aria-labelledby="value-summary-heading"
        >
          <h2 id="value-summary-heading" className="text-2xl font-display mb-4">
            {displayName}
            {slug === "retatrutide" ? " for sale:" : ""} sizes, pricing
            {showCostPerMg ? " and cost per mg" : ""}
          </h2>
          {slug === "retatrutide" && (
            <p className="mb-4 text-muted-foreground leading-relaxed">
              Amino Fuel Labs offers Retatrutide in{" "}
              {rows.map((row) => row.label).join(", ")} vials for laboratory
              research only. Compare the current vial prices and cost per mg
              below, then select a strength to review its availability and
              linked Certificate of Analysis.
            </p>
          )}
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <caption className="sr-only">
                {displayName}: package sizes, current prices, availability and
                certificates
              </caption>
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th scope="col" className="px-4 py-3 font-medium">
                    Size
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Price
                  </th>
                  {showCostPerMg && (
                    <th scope="col" className="px-4 py-3 font-medium">
                      Cost per mg
                    </th>
                  )}
                  <th scope="col" className="px-4 py-3 font-medium">
                    Availability
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Certificate
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.id ?? row.label}
                    className={`border-b border-border/60 last:border-0 ${row.id === selectedVariantId ? "bg-primary/5" : ""}`}
                  >
                    <th
                      scope="row"
                      className="px-4 py-3 text-left font-medium text-foreground"
                    >
                      {showVariantLinks &&
                      row.id !== undefined &&
                      Number.isInteger(row.id) &&
                      row.id > 0 ? (
                        <Link
                          to={productCanonicalPath(slug)}
                          search={{ variant: row.id } as never}
                          className="text-primary underline underline-offset-4"
                          aria-label={`View ${displayName} ${row.label}`}
                        >
                          {row.label}
                        </Link>
                      ) : (
                        row.label
                      )}
                    </th>
                    <td className="px-4 py-3">{row.priceLabel}</td>
                    {showCostPerMg && (
                      <td className="px-4 py-3">
                        {row.mg !== null
                          ? perMg(row.price, row.mg)
                          : "Not comparable"}
                      </td>
                    )}
                    <td className="px-4 py-3">
                      {row.inStock ? "In stock" : "Out of stock"}
                    </td>
                    <td className="px-4 py-3">
                      {row.coaUrl ? (
                        <Link
                          to={row.coaUrl}
                          className="text-primary underline underline-offset-4"
                          aria-label={`${displayName} ${row.label} Certificate of Analysis`}
                        >
                          {row.label} COA
                        </Link>
                      ) : (
                        <span className="text-muted-foreground">
                          Not linked
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {showCostPerMg && retatrutide10?.mg && retatrutide30?.mg && (
            <div className="mt-6">
              <h3 className="mb-2 text-lg font-medium">
                Retatrutide 30mg: price and documentation
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                The Retatrutide 30mg vial is listed at{" "}
                {retatrutide30.priceLabel}, equivalent to approximately{" "}
                {perMg(retatrutide30.price, retatrutide30.mg)}. The 10mg vial is{" "}
                {retatrutide10.priceLabel}, or{" "}
                {perMg(retatrutide10.price, retatrutide10.mg)}. The 30mg option
                has{" "}
                {comparisonLabel(
                  retatrutide30.price / retatrutide30.mg,
                  retatrutide10.price / retatrutide10.mg,
                )}{" "}
                listed cost per mg and{" "}
                {comparisonLabel(retatrutide30.price, retatrutide10.price)}{" "}
                total vial price. Vial size describes the quantity supplied, not
                a dosing recommendation.
              </p>
              <p className="mt-3 text-muted-foreground leading-relaxed">
                Select 30mg above to review the documentation linked to that
                option. Before using the material in laboratory work, confirm
                that the lot on the vial matches the Certificate of Analysis.
                Price and vial size alone do not establish identity or purity.
                {retatrutide30.coaUrl && (
                  <>
                    {" "}
                    Review the{" "}
                    <Link
                      to={retatrutide30.coaUrl}
                      className="text-primary underline"
                    >
                      30mg Certificate of Analysis
                    </Link>
                    .
                  </>
                )}
              </p>
            </div>
          )}
          <ul className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
            {purity && (
              <li>{purity} purity reported by reversed-phase HPLC.</li>
            )}
            <li>
              Lot-matched Certificate of Analysis:{" "}
              <Link
                to={
                  variants.find((variant) => variant.id === selectedVariantId)
                    ?.coaUrl ?? coaUrl
                }
                className="text-primary underline"
              >
                view the {displayName} COA
              </Link>
              .
            </li>
            <li>Same-day USA dispatch on orders placed before 2:00 PM ET.</li>
            <li>Free shipping on orders over $300.</li>
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">
            For laboratory research use only.{" "}
          </p>
        </section>
      )}

      <section
        className="container mx-auto px-4 mt-12 max-w-4xl"
        aria-labelledby="coa-verification-heading"
      >
        <h2
          id="coa-verification-heading"
          className="text-2xl font-display mb-3"
        >
          {displayName} COA and lot verification
        </h2>
        <p className="text-muted-foreground leading-relaxed">
          Each {displayName} lot ships with a third-party Certificate of
          Analysis that lists the lot identifier, the reversed-phase HPLC purity
          result and the mass-spectrometry identity confirmation for that batch.
          Match the lot number printed on the vial to the lot on the COA before
          the material is used in any in-vitro protocol; if the two do not
          match, contact us for the correct document.
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <li>
            <Link
              to={
                variants.find((variant) => variant.id === selectedVariantId)
                  ?.coaUrl ?? coaUrl
              }
              className="text-primary underline"
            >
              {displayName} Certificate of Analysis
            </Link>
          </li>
          {COA_LINKS.map((l) => (
            <li key={l.to}>
              <Link to={l.to} className="text-primary underline">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        {related.length > 0 && (
          <>
            <h3 className="mt-8 mb-2 text-lg font-medium">
              Related research reading
            </h3>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {related.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-primary underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  );
});

export default ProductValueAndCoa;
