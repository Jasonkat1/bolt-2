import { Header } from "@/components/Header";
import { Link } from "@/lib/router-compat";
import { RESEARCH_USE_DISCLAIMER, SITE_FACTS } from "@/data/siteFacts";

export default function EditorialPolicyPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 pt-24 pb-16 max-w-3xl">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground mb-6">
          <ol className="flex flex-wrap gap-2">
            <li><Link to="/" className="hover:text-primary">Home</Link> /</li>
            <li aria-current="page" className="text-foreground">Editorial policy</li>
          </ol>
        </nav>

        <h1 className="text-3xl md:text-4xl font-bold mb-4">Editorial Policy</h1>
        <p className="text-muted-foreground mb-8">
          How research content on aminofuellabs.com is written, sourced, reviewed, corrected, and
          updated.
        </p>

        <div className="rounded-lg border border-amber-500/40 bg-amber-500/5 p-4 text-sm mb-10">
          {RESEARCH_USE_DISCLAIMER}
        </div>

        <section className="space-y-6 text-sm leading-relaxed">
          <div>
            <h2 className="text-xl font-semibold mb-2">Who writes this content</h2>
            <p>
              Articles and reference entries are written and maintained by the Amino Fuel Labs
              research content team, which is the responsible editorial organization named in each
              article's structured data. We do not attribute an article to a named scientific
              reviewer unless a real, consenting reviewer has read that specific article.
            </p>
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-2">How sources are chosen</h2>
            <p>
              We cite primary sources first: peer-reviewed publications, PubMed records,
              ClinicalTrials.gov registrations, regulatory documents, and manufacturer
              documentation. We label the evidence type — in vitro, animal model, human
              observational, or clinical trial — so readers can judge how far a finding generalizes.
            </p>
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-2">What we will not publish</h2>
            <p>
              No dosing, administration, or personal-use instructions. No treatment, cure, or
              outcome promises. No purity values, lot numbers, laboratory names, certifications, or
              testing scopes that are not backed by a document we hold. No invented reviews,
              customer counts, or credentials.
            </p>
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-2">Dates and updates</h2>
            <p>
              Publication dates reflect when an article first went live. A modified date is updated
              only after a meaningful factual or structural edit — never to refresh a timestamp.
            </p>
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-2">Corrections</h2>
            <p>
              Report a factual error to{" "}
              <a href={`mailto:${SITE_FACTS.supportEmail}`} className="text-primary hover:underline">
                {SITE_FACTS.supportEmail}
              </a>
              . Substantive corrections are made in place and the article's modified date is
              updated.
            </p>
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-2">Related pages</h2>
            <p>
              <Link to="/quality-testing" className="text-primary hover:underline">Testing and documentation</Link>{" "}·{" "}
              <Link to="/coa" className="text-primary hover:underline">COA library</Link>{" "}·{" "}
              <Link to="/learn" className="text-primary hover:underline">Research library</Link>{" "}·{" "}
              <Link to="/blog" className="text-primary hover:underline">Research articles</Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
