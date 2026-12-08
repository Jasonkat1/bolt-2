import { Link } from "@/lib/router-compat";
import { ArrowLeft } from "lucide-react";
import { SEO } from "@/components/SEO";

const Terms = () => (
  <div className="min-h-screen bg-background">
    <SEO
      title="Terms of Service"
      description="Read the Amino Fuel Labs terms of service for research-use-only products, ordering, shipping, returns, compliance, and customer responsibilities."
      canonical="/terms"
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

      <h1 className="font-display text-3xl text-foreground mb-6">Terms of Service</h1>
      
      <div className="space-y-4 text-muted-foreground text-sm">
        <p className="text-xs">Last Updated: January 2024</p>
        
        <p><strong className="text-foreground">Research Use Only:</strong> All products are intended for research purposes only—not for human consumption, therapeutic use, or clinical application.</p>
        
        <p><strong className="text-foreground">Age Requirement:</strong> You must be at least 18 years old to purchase. Placing an order confirms you meet this requirement.</p>
        
        <p><strong className="text-foreground">Orders & Payment:</strong> All orders are subject to acceptance and availability. Payment is required at purchase. We reserve the right to refuse or cancel orders.</p>
        
        <p><strong className="text-foreground">Shipping & Returns:</strong> Shipping times are estimates. Unopened items may be returned within 15 days of delivery. Defective, damaged, or incorrectly shipped items must also be reported within 15 days. A $10 return postage fee applies to returned items (waived for defective, damaged, or incorrectly shipped items).</p>
        
        <p><strong className="text-foreground">Liability:</strong> We are not liable for damages from product use or misuse. Maximum liability is limited to the purchase price.</p>
        
        <p><strong className="text-foreground">Contact:</strong> Questions? Email info@aminofuellabs.com</p>
      </div>
    </main>
  </div>
);

export default Terms;
