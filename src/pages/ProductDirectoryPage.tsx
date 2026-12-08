import { SearchLandingPromotions } from "@/components/SearchLandingPromotions";
import { Footer } from "@/components/Footer";
import PageSEO from "@/components/PageSEO";
import { ProductDirectory } from "@/components/products/ProductDirectory";

export default function ProductDirectoryPage() {
  return (
    <div className="min-h-screen bg-background">
      <PageSEO
        title="All Research Products by Category | Amino Fuel Labs"
        description="Browse every Amino Fuel Labs research peptide by category — metabolic, recovery, longevity, neuropeptide, immune and more. Lab-tested, COA documented."
      />
      <SearchLandingPromotions showWelcomePromo={false}>
        {(announcementVisible) => (
          <main className={announcementVisible ? "pt-9" : undefined}>
            <ProductDirectory />
          </main>
        )}
      </SearchLandingPromotions>
      <Footer />
    </div>
  );
}
