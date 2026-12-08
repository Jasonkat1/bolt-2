import { lazy, Suspense } from "react";
import { Header } from "@/components/Header";
import { SEO } from "@/components/SEO";
import heroBackground from "@/assets/hero-vials.webp";

const FAQ = lazy(() => import("@/components/FAQ").then(m => ({ default: m.FAQ })));
const Footer = lazy(() => import("@/components/Footer").then(m => ({ default: m.Footer })));

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Do Amino Fuel Labs products include Certificates of Analysis?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Amino Fuel Labs provides COA documentation for research peptides to verify purity and testing information.',
      },
    },
    {
      '@type': 'Question',
      name: 'Are Amino Fuel Labs peptides for research use only?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Products are sold strictly for laboratory research use only and are not intended for human or animal consumption.',
      },
    },
    {
      '@type': 'Question',
      name: 'Does Amino Fuel Labs ship within the USA?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Amino Fuel Labs ships research-use products within the United States with discreet packaging.',
      },
    },
  ],
};

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-background">
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-cover bg-center bg-no-repeat opacity-40 pointer-events-none z-0"
        style={{ backgroundImage: `url(${heroBackground})` }}
      />
      <SEO
        title="Peptide FAQ — COA, Shipping & Lab Testing"
        description="Answers to common questions about Amino Fuel Labs research peptides, COA documentation, HPLC purity testing, shipping, storage, and research-use requirements."
        canonical="/faq"
        keywords={[
          'research peptide FAQ',
          'peptide COA questions',
          'peptide shipping FAQ',
          'lab tested peptide questions',
          'peptide storage FAQ',
        ]}
        jsonLd={faqJsonLd}
      />
      <Header />
      <main className="pt-20 relative z-10">
        <h1 className="container mx-auto px-4 pt-10 font-display text-4xl md:text-5xl text-foreground text-center">
          Peptide Research FAQ
        </h1>
        <Suspense fallback={<div className="min-h-[40vh] bg-muted/5" />}>
          <FAQ />
        </Suspense>
      </main>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}
