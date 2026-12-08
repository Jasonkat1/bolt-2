import { Link } from "@/lib/router-compat";
import { ArrowLeft } from "lucide-react";
import { SEO } from "@/components/SEO";

const RefundPolicy = () => (
  <div className="min-h-screen bg-background">
    <SEO
      title="Refund & Return Policy"
      description="Review the Amino Fuel Labs 15-day return policy for unopened research products and claims for defective, damaged, or incorrect items."
      canonical="/refund-policy"
    />
    <header className="border-b border-border">
      <div className="container mx-auto px-4 py-4">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
            <span className="font-display text-2xl text-primary-foreground">A</span>
          </div>
          <span className="font-display text-xl tracking-wider text-foreground">AMINO FUEL LABS</span>
        </Link>
      </div>
    </header>

    <main className="container mx-auto px-4 py-12 max-w-3xl">
      <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-6">
        <ArrowLeft className="w-4 h-4" />
        Back
      </Link>

      <h1 className="font-display text-3xl text-foreground mb-6">Refund & Return Policy</h1>

      <div className="space-y-4 text-muted-foreground text-sm">
        <p className="text-xs">Last Updated: September 2026</p>

        <p><strong className="text-foreground">Research Use Only:</strong> All products are sold strictly for laboratory research purposes and are not for human consumption.</p>

        <p><strong className="text-foreground">15-Day Return Window:</strong> Unopened items may be returned within 15 days of delivery. Defective, damaged, or incorrectly shipped items must also be reported within 15 days of delivery.</p>

        <p><strong className="text-foreground">Return Postage:</strong> A $10 postage fee applies to returned items. This fee is waived for defective, damaged, or incorrectly shipped items.</p>

        <p><strong className="text-foreground">How to Request a Refund:</strong> Email info@aminofuellabs.com with your order number, a description of the issue, and photos of the item if damaged or defective. Our team reviews claims within 2 business days.</p>

        <p><strong className="text-foreground">Resolution:</strong> Approved returns and claims are resolved with a replacement shipment or a refund to the original payment method, at our discretion.</p>

        <p><strong className="text-foreground">Non-Returnable:</strong> Due to the nature of research compounds, opened or used items are not eligible for return or refund.</p>

        <p><strong className="text-foreground">Questions:</strong> Email info@aminofuellabs.com and we will be glad to help.</p>
      </div>
    </main>
  </div>
);

export default RefundPolicy;
