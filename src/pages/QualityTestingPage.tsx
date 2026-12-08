import { Header } from "@/components/Header";
import { Link } from "@/lib/router-compat";
import { RESEARCH_USE_DISCLAIMER } from "@/data/siteFacts";
import { activeSiteClaims } from "@/data/verifiedClaims";

const METHODS = [
  {
    name: "Reversed-phase HPLC (purity)",
    measures:
      "Separates the target peptide from process-related impurities and reports the target peak as a percentage of total peak area for the tested lot.",
    doesNotProve:
      "It does not confirm molecular identity on its own, does not measure sterility, and does not describe biological activity.",
  },
  {
    name: "Mass spectrometry (ESI-MS)",
    measures:
      "Detects the molecular mass of the tested material against the expected mass of the declared sequence and reports the target mass as a percentage of the measured signal for that lot.",
    doesNotProve:
      "It does not detect every co-eluting impurity, is not a substitute for the HPLC purity figure, and says nothing about handling after the material leaves the laboratory.",
  },
  {
    name: "LAL endotoxin test",
    measures:
      "Reports the bacterial endotoxin level of the tested lot, expressed in endotoxin units per milligram on the Certificate of Analysis.",
    doesNotProve:
      "An endotoxin result is not a sterility test, does not certify the material as pyrogen-free for any application, and applies only to the lot tested.",
  },
  {
    name: "Lot matching",
    measures:
      "Each Certificate of Analysis is tied to a specific lot number printed on the vial label so documentation and material can be reconciled on receipt.",
    doesNotProve:
      "A certificate for one lot never applies to another lot, and a matching document does not verify storage conditions during transit or in your facility.",
  },
];

export default function QualityTestingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 pt-24 pb-16 max-w-4xl">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground mb-6">
          <ol className="flex flex-wrap gap-2">
            <li><Link to="/" className="hover:text-primary">Home</Link> /</li>
            <li aria-current="page" className="text-foreground">Testing &amp; documentation</li>
          </ol>
        </nav>

        <h1 className="text-3xl md:text-4xl font-bold mb-4">
          Testing and Documentation for Research Peptides
        </h1>
        <p className="text-muted-foreground mb-6">
          This page describes only the analytical documentation Amino Fuel Labs can show you. For
          each method we state what it measures and, just as importantly, what it does not prove.
          Where we hold no documentation, we make no claim.
        </p>
        <p className="text-muted-foreground mb-6">
          Evaluate third-party tested research peptides through the documents available for the
          specific material. Start with the compound name and lot identifier, then review the
          testing laboratory, methods and reported results. Assess a batch-specific peptide COA
          alongside the product specifications, and clarify any missing information before
          selecting material. HPLC purity and net peptide content are different measurements; see{" "}
          <Link to="/blog/peptide-purity-vs-net-content" className="text-primary hover:underline">
            peptide purity versus net peptide content
          </Link>
          {" "}for a detailed explanation.
        </p>

        <div className="rounded-lg border border-amber-500/40 bg-amber-500/5 p-4 text-sm mb-10">
          {RESEARCH_USE_DISCLAIMER}
        </div>

        <h2 className="text-2xl font-semibold mb-4">Analytical methods we document</h2>
        <div className="space-y-6 mb-12">
          {METHODS.map((m) => (
            <section key={m.name} className="rounded-lg border border-border p-5">
              <h3 className="text-lg font-semibold mb-2">{m.name}</h3>
              <p className="text-sm mb-2"><strong>What it measures:</strong> {m.measures}</p>
              <p className="text-sm text-muted-foreground">
                <strong>What it does not prove:</strong> {m.doesNotProve}
              </p>
            </section>
          ))}
        </div>

        <h2 className="text-2xl font-semibold mb-4">Verified statements</h2>
        <ul className="space-y-2 mb-12 text-sm">
          {activeSiteClaims().map((c) => (
            <li key={c.id} className="rounded border border-border p-3">
              <span className="text-muted-foreground">{c.label}: </span>
              {c.value}
              {c.evidenceUrl && (
                <>
                  {" "}
                  <Link to={c.evidenceUrl} className="text-primary hover:underline">
                    View evidence
                  </Link>
                </>
              )}
            </li>
          ))}
        </ul>

        <h2 className="text-2xl font-semibold mb-4">What we do not claim</h2>
        <p className="text-sm text-muted-foreground mb-12">
          Amino Fuel Labs holds no accreditation of its own and claims no cGMP compliance,
          cleanroom classification or domestic synthesis. Results such as endotoxin, sterility,
          residual solvents, heavy metals and microbial limits are reported per lot on the
          Certificate of Analysis, by the testing laboratory named on that document, and apply
          only to the lot tested. If a supplier states more than that, ask for the certificate
          that carries the accrediting body, the scope, and an expiry date.
        </p>

        <h2 className="text-2xl font-semibold mb-4">Verify a document</h2>
        <p className="text-sm mb-4">
          Every listed compound has a lot-matched Certificate of Analysis in the{" "}
          <Link to="/coa" className="text-primary hover:underline">COA library</Link>. Compare the
          lot number on the certificate with the lot printed on the vial before use in any protocol.
        </p>
        <p className="text-sm">
          Related reading:{" "}
          <Link to="/learn" className="text-primary hover:underline">research library</Link>,{" "}
          <Link to="/lab-reports" className="text-primary hover:underline">lab reports</Link>,{" "}
          <Link to="/research-peptides-for-sale" className="text-primary hover:underline">
            research peptides for sale
          </Link>
          .
        </p>
      </main>
    </div>
  );
}
