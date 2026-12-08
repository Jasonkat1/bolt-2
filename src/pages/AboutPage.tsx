import { lazy, Suspense } from "react";
import { Header } from "@/components/Header";
import { SEO } from "@/components/SEO";

const About = lazy(() => import("@/components/About").then(m => ({ default: m.About })));
const TopicalAuthority = lazy(() => import("@/components/TopicalAuthority").then(m => ({ default: m.TopicalAuthority })));
const EEAT = lazy(() => import("@/components/EEAT").then(m => ({ default: m.EEAT })));
const Footer = lazy(() => import("@/components/Footer").then(m => ({ default: m.Footer })));

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="About Amino Fuel Labs — US Peptide Lab, COA on Every Lot"
        description="Founded by researchers: 99%+ HPLC-verified peptides, lot-matched third-party COAs and same-day US dispatch. See our testing standards."
        canonical="/about"
        keywords={[
          'about Amino Fuel Labs',
          'lab tested peptide supplier',
          'research peptide company',
          'COA verified peptides',
          'USA peptide supplier',
        ]}
      />
      <Header />
      <main className="pt-20">
        <h1 className="text-4xl md:text-6xl font-bold text-center px-4 pt-8">
          About Amino Fuel Labs | Premium Research Peptides &amp; Lab-Tested Quality
        </h1>
        <Suspense fallback={<div className="min-h-[40vh] bg-muted/5" />}>
          <About />
        </Suspense>
        <Suspense fallback={<div className="min-h-[40vh] bg-muted/5" />}>
          <TopicalAuthority />
        </Suspense>
        <Suspense fallback={<div className="min-h-[40vh] bg-muted/5" />}>
          <EEAT />
        </Suspense>
      </main>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}
