import { memo } from "react";
import { Link } from "@/lib/router-compat";
import {
  categoryLabels,
  getProductLinkBySlug,
  getProductsByCategory,
  productLinks,
  type ProductCategory,
} from "@/data/productLinks";

/**
 * Site-wide internal link hub for product landing pages.
 * Distributes link equity three ways:
 *   1. Category siblings (topical clustering)
 *   2. Full catalog anchor cloud (crawl depth = 1 from any product page)
 *   3. Trust/utility hub pages (COA, lab reports, guides)
 */

/**
 * Authority concentration: every product page links to the canonical catalog
 * page and the four flagship products with descriptive anchors, so internal
 * link equity is focused where rankings matter most.
 */
const PRIORITY_LINKS: { to: string; label: string }[] = [
  { to: "/research-peptides-for-sale", label: "Research Peptides for Sale" },
  { to: "/peptides/retatrutide", label: "Buy Retatrutide" },
  { to: "/peptides/bpc-157", label: "Buy BPC-157" },
  { to: "/bpc-157-for-sale", label: "BPC-157 Buying Guide" },
  { to: "/peptides/tb-500", label: "Buy TB-500" },
  { to: "/peptides/tirzepatide", label: "Buy Tirzepatide" },
];

/** Long-form guides that would otherwise be orphaned from product pages. */
const GUIDE_LINKS: { to: string; label: string }[] = [
  { to: "/retatrutide-vs-tirzepatide", label: "Retatrutide vs Tirzepatide" },
  { to: "/retatrutide-research-guide", label: "Retatrutide Research Guide" },
  { to: "/retatrutide-reconstitution-guide", label: "Retatrutide Reconstitution Guide" },
  { to: "/retatrutide-fda-approval-status", label: "Retatrutide Documentation Guide" },
  { to: "/retatrutide-cost-per-mg", label: "Retatrutide Cost per mg" },
  { to: "/bpc-157-vs-tb-500", label: "BPC-157 vs TB-500" },
  { to: "/peptide-storage-guide", label: "Peptide Storage Guide" },
  { to: "/peptide-stacking-protocols", label: "Peptide Stacking Protocols" },
  { to: "/coa-tested-peptides", label: "COA Tested Peptides" },
  { to: "/bpc-157-and-tb-500-stack", label: "BPC-157 and TB-500 Stack Guide" },
  { to: "/cjc-1295-ipamorelin-peptide", label: "CJC-1295 + Ipamorelin Guide" },
  { to: "/hgh-peptides-research", label: "HGH Peptides Research Guide" },
  { to: "/pt-141-peptide", label: "PT-141 Research Guide" },
  { to: "/nad-vs-nmn", label: "NAD vs NMN" },
  { to: "/mots-c-vs-aod-9604", label: "MOTS-C vs AOD-9604" },
  { to: "/semax-vs-selank", label: "Semax vs Selank" },
  { to: "/cjc-1295-vs-tesamorelin", label: "CJC-1295 vs Tesamorelin" },
  { to: "/epithalon-vs-mots-c", label: "Epithalon vs MOTS-C" },
];

const RESOURCE_LINKS: { to: string; label: string }[] = [
  { to: "/research-peptides-for-sale", label: "All Research Peptides for Sale" },
  { to: "/research-products", label: "Full Research Product Directory" },
  { to: "/lab-reports", label: "Third-Party HPLC Lab Reports" },
  { to: "/coa", label: "Certificates of Analysis (COA)" },
  { to: "/reconstitution-guide", label: "Peptide Reconstitution Calculator" },
  { to: "/peptide-info", label: "Peptide Research Information" },
  { to: "/blog", label: "Peptide Research Articles" },
  { to: "/faq", label: "Research Peptide FAQ" },
  { to: "/wholesale", label: "Bulk & Wholesale Peptides" },
  { to: "/about", label: "About Amino Fuel Labs" },
];

interface InternalLinkHubProps {
  /** Slug of the current /buy/:slug page, excluded from all link lists. */
  currentSlug: string;
  /** Numeric product id, used to link this product's own COA page. */
  coaProductId?: number;
}

export const InternalLinkHub = memo(function InternalLinkHub({
  currentSlug,
  coaProductId,
}: InternalLinkHubProps) {
  const current = getProductLinkBySlug(currentSlug);
  const category = current?.category as ProductCategory | undefined;

  const siblings = category
    ? getProductsByCategory(category).filter((p) => p.slug !== currentSlug)
    : [];

  const catalog = productLinks.filter((p) => p.slug !== currentSlug);
  const priority = PRIORITY_LINKS.filter(
    (l) => l.to !== current?.href
  );
  const resources = coaProductId
    ? [
        {
          to: `/coa/${coaProductId}`,
          label: `Certificate of Analysis for ${current?.name ?? "this peptide"}`,
        },
        ...RESOURCE_LINKS,
      ]
    : RESOURCE_LINKS;

  return (
    <section
      aria-labelledby="internal-link-hub-heading"
      className="container mx-auto px-4 mt-14"
    >
      <div className="rounded-xl border border-border bg-card p-6 space-y-8">
        <h2
          id="internal-link-hub-heading"
          className="text-2xl font-display text-foreground"
        >
          Explore more research peptides
        </h2>

        <nav aria-label="Featured research peptides">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Most requested research peptides
          </h3>
          <ul className="flex flex-wrap gap-2">
            {priority.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  className="inline-block rounded-full bg-primary/10 border border-primary/50 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20 transition-colors"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {siblings.length > 0 && category && (
          <nav aria-label={`${categoryLabels[category]} peptides`}>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              More {categoryLabels[category]}
            </h3>
            <ul className="flex flex-wrap gap-2">
              {siblings.map((p) => (
                <li key={p.slug}>
                  <Link
                    to={p.href}
                    className="inline-block rounded-full border border-primary/40 px-3 py-1.5 text-xs text-primary hover:bg-primary/10 transition-colors"
                  >
                    Buy {p.name} Online
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <nav aria-label="Full peptide catalog">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Complete peptide catalog
          </h3>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3 lg:grid-cols-4">
            {catalog.map((p) => (
              <li key={p.slug}>
                <Link
                  to={p.href}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  {p.name} for Sale
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Research resources">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Research resources
          </h3>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {resources.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Research guides and comparisons">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Research guides &amp; comparisons
          </h3>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {GUIDE_LINKS.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
});

export default InternalLinkHub;
