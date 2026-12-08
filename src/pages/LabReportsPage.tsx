import { lazy, Suspense } from "react";
import { Header } from "@/components/Header";
import { SEO } from "@/components/SEO";

const LabReports = lazy(() => import("@/components/LabReports").then(m => ({ default: m.LabReports })));
const Footer = lazy(() => import("@/components/Footer").then(m => ({ default: m.Footer })));

export default function LabReportsPage() {
  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Peptide Lab Reports & COA | HPLC Purity Testing"
        description="View Amino Fuel Labs peptide lab reports and Certificates of Analysis. Verify HPLC-tested purity, batch documentation, and research peptide quality records."
        canonical="/lab-reports"
        keywords={[
          'peptide lab reports',
          'peptide COA',
          'Certificate of Analysis peptides',
          'HPLC purity testing',
          'lab verified peptides',
        ]}
      />
      <Header />
      <main className="pt-24">
        <div className="container mx-auto px-4 pt-8 pb-4 text-center">
          <h1 className="font-display text-4xl md:text-5xl text-foreground">
            Lab Reports & Certificates of Analysis
          </h1>
          <p className="afl-hero-sub mt-3 font-medium max-w-2xl mx-auto">
            Independent third-party testing for every batch — purity, identity, and quality verified.
          </p>
        </div>
        <Suspense fallback={<div className="min-h-[40vh] bg-muted/5" />}>
          <LabReports />
        </Suspense>
      </main>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}
