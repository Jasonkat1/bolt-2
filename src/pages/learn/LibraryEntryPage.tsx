import { lazy, Suspense } from "react";
import { Link, useParams } from "@/lib/router-compat";
import { Header } from "@/components/Header";
import {
  getLibraryEntry,
  resolveRelated,
  RESEARCH_USE_DISCLAIMER,
  type ResearchLibraryEntry,
} from "@/data/researchLibrary";
import { PRODUCT_LANDING_PAGES } from "@/data/productLandingRegistry";
import NotFound from "@/pages/NotFound";
import InternalLinkHub from "@/components/seo/InternalLinkHub";

const Footer = lazy(() => import("@/components/Footer").then((m) => ({ default: m.Footer })));

const EYEBROW: Record<string, string> = {
  compound: "Research Compound Reference",
  comparison: "Research Comparison Reference",
  guide: "Laboratory Method Guide",
};

/** Only links to a product that actually exists and is active in the catalog. */
function activeProduct(entry: ResearchLibraryEntry) {
  if (!entry.productSlug) return undefined;
  return PRODUCT_LANDING_PAGES.find(
    (p) => p.slug === entry.productSlug && p.landingPageEnabled && p.inStock
  );
}

export default function LibraryEntryPage() {
  const params = useParams() as { slug?: string };
  const entry = getLibraryEntry(params.slug ?? "");

  if (!entry) return <NotFound />;

  const product = activeProduct(entry);
  const related = resolveRelated(entry);
  const heading = entry.h1 ?? entry.title;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-4xl">
          <nav aria-label="Breadcrumb" className="text-sm text-white mb-6">
            <ol className="flex flex-wrap items-center gap-2 list-none p-0">
              <li>
                <Link to="/" className="hover:text-white/80 underline underline-offset-4">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link to="/learn" className="hover:text-white/80 underline underline-offset-4">
                  Research Library
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>{entry.category}</li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-white">
                {heading}
              </li>
            </ol>
          </nav>

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-white mb-3">
            {EYEBROW[entry.contentType]}
          </p>
          <h1 className="font-display text-3xl md:text-5xl text-white mb-5">{heading}</h1>
          <p className="text-base md:text-lg text-white leading-relaxed">
            {entry.summary}
          </p>

          {entry.facts.length > 0 && (
            <section className="mt-10" aria-labelledby="verified-facts">
              <h2 id="verified-facts" className="font-display text-2xl text-white mb-4">
                Verified record fields
              </h2>
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-sm">
                  <caption className="sr-only">
                    Recorded identifiers for {heading} from Amino Fuel Labs documentation
                  </caption>
                  <tbody>
                    {entry.facts.map((fact) => (
                      <tr key={fact.label} className="border-b border-border last:border-0">
                        <th
                          scope="row"
                          className="text-left align-top font-semibold text-white p-3 w-1/3 bg-card"
                        >
                          {fact.label}
                        </th>
                        <td className="p-3 text-white break-words">
                          {fact.href ? (
                            <Link
                              to={fact.href}
                              className="text-white underline underline-offset-4 hover:text-white/80"
                            >
                              {fact.value} — view lot documentation
                            </Link>
                          ) : (
                            fact.value
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {entry.table && (
            <section className="mt-10" aria-labelledby="attribute-comparison">
              <h2 id="attribute-comparison" className="font-display text-2xl text-white mb-4">
                Attribute comparison
              </h2>
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-sm">
                  <caption className="sr-only">Verified attribute comparison for {heading}</caption>
                  <thead>
                    <tr className="bg-card">
                      {entry.table.columns.map((c) => (
                        <th key={c} scope="col" className="text-left p-3 font-semibold text-white">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {entry.table.rows.map((row) => (
                      <tr key={row[0]} className="border-t border-border">
                        {row.map((cell, i) =>
                          i === 0 ? (
                            <th
                              key={i}
                              scope="row"
                              className="text-left align-top p-3 font-semibold text-white"
                            >
                              {cell}
                            </th>
                          ) : (
                            <td key={i} className="p-3 align-top text-white">
                              {cell}
                            </td>
                          )
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {entry.sections.map((section) => (
            <section key={section.heading} className="mt-10">
              <h2 className="font-display text-2xl text-white mb-3">{section.heading}</h2>
              {section.paragraphs?.map((p, i) => (
                <p key={i} className="text-white leading-relaxed mb-3">
                  {p}
                </p>
              ))}
              {section.list && (
                <ul className="list-disc pl-6 space-y-2 text-white">
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {entry.faqs.length > 0 && (
            <section className="mt-12" aria-labelledby="faq-heading">
              <h2 id="faq-heading" className="font-display text-2xl text-white mb-4">
                Frequently asked questions
              </h2>
              <dl className="space-y-5">
                {entry.faqs.map((faq) => (
                  <div key={faq.q} className="rounded-xl border border-border bg-card p-5">
                    <dt className="font-semibold text-white mb-2">{faq.q}</dt>
                    <dd className="text-white leading-relaxed">{faq.a}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {entry.references.length > 0 && (
            <section className="mt-12" aria-labelledby="references-heading">
              <h2 id="references-heading" className="font-display text-2xl text-white mb-4">
                References
              </h2>
              <ul className="space-y-3 list-disc pl-6 text-white">
                {entry.references.map((ref) => (
                  <li key={ref.url}>
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="text-white underline underline-offset-4 hover:text-white/80"
                    >
                      {ref.title}
                    </a>{" "}
                    — {ref.publisher}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {related.length > 0 && (
            <section className="mt-12" aria-labelledby="related-heading">
              <h2 id="related-heading" className="font-display text-2xl text-white mb-4">
                Related references
              </h2>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 list-none p-0">
                {related.map((rel) => (
                  <li key={rel.slug}>
                    <Link
                      to={`/learn/${rel.slug}`}
                      className="block h-full rounded-xl border border-border bg-card p-4 hover:border-primary transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-white">
                        {rel.category}
                      </span>
                      <span className="block font-semibold text-white mt-1">
                        {rel.h1 ?? rel.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {product && (
            <section className="mt-12 rounded-xl border border-border bg-card p-6">
              <h2 className="font-display text-xl text-white mb-2">
                Research material availability
              </h2>
              <p className="text-white mb-4">
                When reviewing material for a defined study, compare the recorded identity, lot,
                specifications and documentation with the current{" "}
                <Link to={new URL(product.canonicalUrl).pathname} className="text-white underline underline-offset-4 hover:text-white/80">
                  {product.shortName} research product page
                </Link>
                . Catalog listings are for laboratory research only.
              </p>
            </section>
          )}

          <p className="mt-12 rounded-lg border border-border bg-card p-4 text-sm text-white">
            {RESEARCH_USE_DISCLAIMER}
          </p>
        </div>
        <div className="pb-16">
          <div className="[&_a]:text-white [&_a:hover]:text-white/80 [&_h2]:text-white [&_h3]:text-white [&_span]:text-white">
            <InternalLinkHub currentSlug={product?.slug ?? ""} />
          </div>
        </div>
      </main>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}
