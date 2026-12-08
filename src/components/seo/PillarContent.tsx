import { Link } from "@/lib/router-compat";
import { CATEGORY_HUB_LINKS } from "@/data/categoryHubLinks";
import { RESEARCH_USE_DISCLAIMER } from "@/data/siteFacts";

const EVALUATION_POINTS = [
  {
    title: "Lot matching",
    body: "The lot number on the certificate must match the lot printed on the vial label. A document for a different lot describes different material.",
  },
  {
    title: "Analytical method",
    body: "Look for the method behind each number: reversed-phase HPLC for purity, mass spectrometry for identity. A percentage with no stated method is not evidence.",
  },
  {
    title: "Identity",
    body: "Mass-spectrometry data should show a measured mass consistent with the expected mass of the declared sequence.",
  },
  {
    title: "Purity",
    body: "Purity is reported as the target peak against total peak area for that lot, so treat it as a lot-specific value rather than a permanent product attribute.",
  },
  {
    title: "Document date",
    body: "Check the analysis date. An old certificate paired with new material tells you nothing about the vial in front of you.",
  },
  {
    title: "Storage information",
    body: "Documentation should state the storage condition the material was supplied under so your own handling records start from a known point.",
  },
];

const FAQS = [
  {
    q: "What are these research peptides intended for?",
    a: "Laboratory research use only. They are not for diagnostic or therapeutic application.",
  },
  {
    q: "Does every listed compound come with a Certificate of Analysis?",
    a: "Yes. Each listed compound has a lot-matched Certificate of Analysis available in the COA library, reporting HPLC purity and mass-spectrometry identity for that lot.",
  },
  {
    q: "How do I verify the certificate matches my vial?",
    a: "Compare the lot number on the certificate with the lot printed on the vial label. If the two do not match, do not treat the document as evidence for that vial.",
  },
  {
    q: "What testing does Amino Fuel Labs document?",
    a: "Reversed-phase HPLC for purity and mass spectrometry for identity, plus the further results recorded on each lot Certificate of Analysis. We do not claim cGMP accreditation or cleanroom classification.",
  },
  {
    q: "Where do orders ship from and when?",
    a: "Orders are fulfilled within the United States. Shipping options, costs, and the current dispatch schedule are shown at checkout before you confirm an order.",
  },
  {
    q: "Is shipping free?",
    a: "Orders over $300 ship free. Below that threshold the calculated shipping cost is shown in the cart before checkout.",
  },
  {
    q: "Can I get dosing or administration guidance?",
    a: "No. We do not provide dosing, administration, or personal-use guidance of any kind. Our documentation covers identity, purity, and handling only.",
  },
  {
    q: "What if a certificate is missing for a lot I received?",
    a: "Contact us with the lot number and we will supply the matching document. We never substitute a certificate from a different lot.",
  },
];

export function PillarContent() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.aminofuellabs.com/" },
      {
        "@type": "ListItem",
        position: 2,
        name: "Research peptides for sale",
        item: "https://www.aminofuellabs.com/research-peptides-for-sale",
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Category links from live inventory */}
      <section className="py-12 border-t border-border/50">
        <div className="container px-4 mx-auto max-w-4xl">
          <h2 className="text-2xl font-bold mb-4">Browse by research category</h2>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 text-sm">
            {CATEGORY_HUB_LINKS.map((c) => (
              <li key={c.slug}>
                <a
                  href={`/research-peptides/${c.slug}`}
                  className="text-primary hover:underline"
                >
                  {c.label} research peptides
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Documentation evaluation */}
      <section className="py-12 border-t border-border/50 bg-muted/10">
        <div className="container px-4 mx-auto max-w-4xl">
          <h2 className="text-2xl font-bold mb-6">
            How to Evaluate Research Peptide Documentation
          </h2>
          <div className="grid md:grid-cols-2 gap-5 text-sm">
            {EVALUATION_POINTS.map((p) => (
              <div key={p.title}>
                <h3 className="font-semibold text-foreground mb-1">{p.title}</h3>
                <p className="text-muted-foreground">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testing & documentation */}
      <section className="py-12 border-t border-border/50">
        <div className="container px-4 mx-auto max-w-4xl">
          <h2 className="text-2xl font-bold mb-4">Testing and Documentation</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Purity is reported by reversed-phase HPLC and identity by mass spectrometry, both tied
            to the lot number on the vial. Read what each method proves — and what it does not — on
            the{" "}
            <a href="/quality-testing" className="text-primary hover:underline">
              testing and documentation page
            </a>
            , then pull the exact certificate from the{" "}
            <a href="/coa" className="text-primary hover:underline">COA library</a>.
          </p>
        </div>
      </section>

      {/* Procurement guide */}
      <section className="py-12 border-t border-border/50 bg-muted/10">
        <div className="container px-4 mx-auto max-w-4xl">
          <h2 className="text-2xl font-bold mb-4">A short procurement guide</h2>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-muted-foreground">
            <li>Confirm the compound, strength, and quantity your protocol calls for before comparing suppliers.</li>
            <li>Ask for the certificate covering the lot you will actually receive, not a sample document.</li>
            <li>Check that the stated analytical methods match the numbers being claimed.</li>
            <li>Record the lot number, receipt date, and storage condition in your own inventory log.</li>
            <li>Keep documentation with the material so any later question can be traced back to a specific lot.</li>
          </ol>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-12 border-t border-border/50">
        <div className="container px-4 mx-auto max-w-4xl">
          <h2 className="text-2xl font-bold mb-6">Frequently asked questions</h2>
          <dl className="space-y-5 text-sm">
            {FAQS.map((f) => (
              <div key={f.q}>
                <dt className="font-semibold text-foreground">{f.q}</dt>
                <dd className="text-muted-foreground mt-1">{f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Research library links */}
      <section className="py-12 border-t border-border/50 bg-muted/10">
        <div className="container px-4 mx-auto max-w-4xl">
          <h2 className="text-2xl font-bold mb-4">Reference reading</h2>
          <ul className="space-y-2 text-sm">
            <li><Link to="/learn" className="text-primary hover:underline">Research library index</Link></li>
            <li><Link to="/reconstitution-guide" className="text-primary hover:underline">Handling and reconstitution reference</Link></li>
            <li><Link to="/editorial-policy" className="text-primary hover:underline">Editorial policy</Link></li>
          </ul>
          <p className="text-xs text-muted-foreground mt-6">{RESEARCH_USE_DISCLAIMER}</p>
        </div>
      </section>
    </>
  );
}

export default PillarContent;
