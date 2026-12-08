import { Link } from "@/lib/router-compat";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { SEO } from "@/components/SEO";

const Disclaimer = () => {
  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Research Use Disclaimer"
        description="Review Amino Fuel Labs research-use-only disclaimer, product limitations, compliance responsibilities, and no-medical-claims policy."
        canonical="/disclaimer"
      />
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <span className="font-display text-2xl text-primary-foreground">A</span>
            </div>
            <span className="font-display text-xl tracking-wider text-foreground">
              AMINO FUEL LABS
            </span>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        <div className="flex items-center gap-3 mb-8">
          <AlertTriangle className="w-8 h-8 text-neon-cyan" />
          <h1 className="font-display text-4xl text-foreground">Disclaimer</h1>
        </div>

        <div className="prose prose-invert max-w-none space-y-6 text-muted-foreground">
          <div className="bg-card border border-border rounded-lg p-6 mb-8">
            <p className="text-foreground font-semibold text-lg mb-2">Important Notice</p>
            <p>All products offered by Amino Fuel Labs are strictly for laboratory research use only. These products are NOT intended for human or animal consumption.</p>
          </div>

          <section>
            <h2 className="text-xl font-display text-foreground mt-8 mb-4">Research Purpose Only</h2>
            <p>Our peptides and research chemicals are sold exclusively for in-vitro research, laboratory experimentation, and educational purposes. By purchasing from us, you acknowledge and agree to use products solely for lawful research purposes.</p>
          </section>

          <section>
            <h2 className="text-xl font-display text-foreground mt-8 mb-4">No Medical Claims</h2>
            <p>Amino Fuel Labs makes no claims regarding the therapeutic, medicinal, or pharmaceutical properties of any products. Information provided is for educational purposes and should not be construed as medical advice.</p>
          </section>

          <section>
            <h2 className="text-xl font-display text-foreground mt-8 mb-4">Buyer Responsibility</h2>
            <p>Purchasers assume all responsibility for ensuring compliance with applicable laws and regulations in their jurisdiction. It is your responsibility to verify the legality of purchasing research chemicals in your location.</p>
          </section>

          <section>
            <h2 className="text-xl font-display text-foreground mt-8 mb-4">Quality Assurance</h2>
            <p>All products undergo rigorous third-party testing and come with Certificates of Analysis (COA) verifying purity and composition. However, this does not imply suitability for any purpose other than research.</p>
          </section>

          <section>
            <h2 className="text-xl font-display text-foreground mt-8 mb-4">Indemnification</h2>
            <p>By purchasing from Amino Fuel Labs, you agree to indemnify and hold harmless the company from any claims, damages, or legal actions arising from misuse of products.</p>
          </section>

          <section>
            <h2 className="text-xl font-display text-foreground mt-8 mb-4">Questions</h2>
            <p>If you have questions about proper use of our research products, contact us at info@aminofuellabs.com</p>
          </section>
        </div>
      </main>
    </div>
  );
};

export default Disclaimer;
