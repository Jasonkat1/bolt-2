import { lazy, Suspense } from "react";
import { useLocation } from "@/lib/router-compat";
import { Header } from "@/components/Header";
import { SEO } from "@/components/SEO";
import benefitsInfographic from "@/assets/images/peptide-product-knowledge-v4.webp.asset.json";

const PeptideInfo = lazy(() => import("@/components/PeptideInfo").then(m => ({ default: m.PeptideInfo })));
const Footer = lazy(() => import("@/components/Footer").then(m => ({ default: m.Footer })));

const faqs = [
  {
    q: "What are peptides?",
    a: "Peptides are short chains of amino acids — typically 2 to 50 — linked together by peptide bonds. They are smaller than proteins and act as signaling molecules that regulate hormones, immune response, tissue repair, and metabolism throughout the body.",
  },
  {
    q: "What is a peptide bond?",
    a: "A peptide bond is a covalent amide linkage formed between the carboxyl group (-COOH) of one amino acid and the amino group (-NH2) of another, releasing a molecule of water. This condensation reaction joins amino acids into peptide chains and ultimately proteins.",
  },
  {
    q: "What is the difference between peptides and proteins?",
    a: "Both peptides and proteins are built from amino acids joined by peptide bonds. The distinction is length and structure: peptides generally contain fewer than 50 amino acids and have a simpler structure, while proteins are longer polypeptide chains (often hundreds of amino acids) that fold into complex 3D shapes with specific biological functions.",
  },
  {
    q: "What is an amino acid chain?",
    a: "An amino acid chain — also called a polypeptide — is a sequence of amino acids connected by peptide bonds. The N-terminal end has a free amino group, the C-terminal end has a free carboxyl group, and the specific order of amino acids determines the peptide's three-dimensional shape and biological activity.",
  },
  {
    q: "How is a peptide formed?",
    a: "Peptide formation occurs through a dehydration synthesis (condensation) reaction. The hydroxyl group from one amino acid's carboxyl group and a hydrogen from the next amino acid's amino group combine to release water, leaving a peptide bond (-CO-NH-) between the two amino acids.",
  },
  {
    q: "What is the N-terminal of a peptide?",
    a: "The N-terminal (amino terminus) is the end of a peptide or protein chain with a free α-amino group. By convention, peptide sequences are written from the N-terminal on the left to the C-terminal (carboxyl terminus) on the right. The N-terminal is typically where translation begins and is often involved in cellular signaling and protein targeting.",
  },
];

const hubLinks: { label: string; href: string }[] = [
  { label: "Full research peptide catalog", href: "/research-peptides-for-sale" },
  { label: "Certificate of Analysis library", href: "/coa" },
  { label: "Lab reports", href: "/lab-reports" },
  { label: "Research library", href: "/learn" },
  { label: "Research articles", href: "/blog" },
  { label: "Quality and testing", href: "/quality-testing" },
  { label: "Buy Retatrutide", href: "/peptides/retatrutide" },
  { label: "Buy Tirzepatide", href: "/peptides/tirzepatide" },
  { label: "Buy HGH 191aa", href: "/peptides/hgh" },
  { label: "Buy BPC-157", href: "/peptides/bpc-157" },
  { label: "Buy TB-500", href: "/peptides/tb-500" },
  { label: "Buy GHK-Cu", href: "/peptides/ghk-cu" },
  { label: "Reconstitution guide", href: "/reconstitution-guide" },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

export default function PeptideInfoPage() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background/70">
      <SEO
        title="What Are Peptides? Types, Uses & Purity Explained"
        description="Peptides explained in plain English: peptides vs proteins, the 5 main research classes, how HPLC purity is verified, and how to store and reconstitute."
        canonical="/peptide-info"
        keywords={[
          'what are peptides',
          'peptide bonds',
          'peptides vs proteins',
          'amino acid chain',
          'peptide definition',
          'peptide formation',
          'polypeptide bond',
          'n-terminal',
          'lab peptides and proteins',
        ]}
        jsonLd={faqJsonLd}
      />
      <Header />
      <main className="pt-20">
        <section className="pt-4 pb-2 md:pt-6 md:pb-3 relative overflow-hidden" aria-label="Product knowledge and information">
          <div className="w-full max-w-md md:max-w-2xl lg:max-w-3xl mx-auto px-4">
            <img
              src={benefitsInfographic.url}
              alt="Amino Fuel Labs Product Knowledge & Information infographic: research peptide catalog grouped by research area — metabolic, cellular energy and mitochondria, tissue repair and inflammation, growth-hormone, skin and pigmentation, immune, cognitive and sleep, reproductive and hormonal, oncology research, and laboratory supplies."
              width={640}
              height={1920}
              className="w-full h-auto rounded-xl border border-border/40 shadow-md"
              sizes="(max-width: 768px) 90vw, 672px"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </div>
        </section>
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-10 print:opacity-0 text-white">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4 text-white">
            What Are Peptides? A Complete Guide to Peptides, Proteins & Amino Acid Chains
          </h1>
          <p className="text-base sm:text-lg leading-relaxed mb-6 text-white">
            Peptides are short chains of amino acids linked together by peptide bonds — the same covalent
            amide linkage that builds every protein in the body. This guide explains the peptide definition,
            how peptide bonds form, the difference between peptides and proteins, and how researchers use
            lab-tested peptides and proteins to study cellular signaling, tissue repair, metabolism, and
            longevity pathways.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-3 text-white">Peptide Definition</h2>
          <p className="leading-relaxed mb-4 text-white">
            A peptide is a molecule made of two or more amino acids joined by peptide bonds. Chains of fewer
            than ~50 amino acids are generally called peptides; longer chains that fold into a defined
            three-dimensional structure are called proteins. Every peptide has an N-terminal (free amino
            group) and a C-terminal (free carboxyl group), and its specific amino acid sequence determines
            its biological activity.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-3 text-white">What Is a Peptide Bond?</h2>
          <p className="leading-relaxed mb-4 text-white">
            A peptide bond (-CO-NH-) is a covalent amide bond formed when the carboxyl group of one amino
            acid reacts with the amino group of another, releasing a single molecule of water. This
            dehydration synthesis (condensation) reaction is how all polypeptides — and ultimately proteins —
            are built, both in the lab and inside living cells on the ribosome.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-3 text-white">Peptides vs. Proteins</h2>
          <p className="leading-relaxed mb-4 text-white">
            Peptides and proteins are made from the same 20 standard amino acids and the same peptide bond
            chemistry. The difference is size and structure: peptides are short (2–50 amino acids) and
            often act as signaling molecules, while proteins are longer polypeptide chains that fold into
            complex 3D structures with enzymatic, structural, or transport roles. Because peptides are
            smaller, they are easier to synthesize, characterize, and study in controlled research settings.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-3 text-white">Amino Acid Chains & Polypeptide Structure</h2>
          <p className="leading-relaxed mb-4 text-white">
            An amino acid chain is read from the N-terminal on the left to the C-terminal on the right.
            The sequence (primary structure) is encoded in DNA and dictates how the chain folds into
            secondary structures (alpha helices, beta sheets), tertiary structure (the full 3D fold), and —
            when multiple chains assemble — quaternary structure. Every research peptide sold by Amino Fuel
            Labs is verified by mass spectrometry and HPLC to confirm the exact amino acid sequence and
            ≥99% purity.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-3 text-white">Frequently Asked Questions</h2>
          <div className="space-y-5 mt-4">
            {faqs.map(({ q, a }) => (
              <div key={q}>
                <h3 className="text-lg font-semibold mb-1 text-white">{q}</h3>
                <p className="leading-relaxed text-white">{a}</p>
              </div>
            ))}
          </div>

          <h2 className="text-2xl font-semibold mt-10 mb-3 text-white">Continue Researching</h2>
          <p className="leading-relaxed mb-4 text-white">
            Lot documentation, compound references and the full catalog. All material is supplied for
            laboratory research use only.
          </p>
          <ul className="grid gap-2 sm:grid-cols-2 text-white">
            {hubLinks.map(({ label, href }) => (
              <li key={href}>
                <a href={href} className="underline underline-offset-4 hover:opacity-80 text-white">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <Suspense fallback={<div className="min-h-[40vh] bg-muted/5" />}>
          <PeptideInfo />
        </Suspense>
      </main>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}
