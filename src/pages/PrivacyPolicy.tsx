import { Link } from "@/lib/router-compat";
import { ArrowLeft } from "lucide-react";
import { SEO } from "@/components/SEO";

const PrivacyPolicy = () => (
  <div className="min-h-screen bg-background">
    <SEO
      title="Privacy Policy"
      description="Read the Amino Fuel Labs privacy policy covering the data we collect, how we use and protect it, cookies, and your privacy rights."
      canonical="/privacy-policy"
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

      <h1 className="font-display text-3xl text-foreground mb-6">Privacy Policy</h1>

      <div className="space-y-4 text-muted-foreground text-sm">
        <p className="text-xs">Last Updated: January 2026</p>

        <p><strong className="text-foreground">Information We Collect:</strong> When you place an order or create an account, we collect your name, email address, shipping address, and order details. We do not store payment card information.</p>

        <p><strong className="text-foreground">How We Use Your Information:</strong> We use your information to process and ship orders, send order confirmations and receipts, provide customer support, and—only with your consent—send occasional promotional emails. You can unsubscribe at any time.</p>

        <p><strong className="text-foreground">Data Security:</strong> We use industry-standard encryption and access controls to protect your personal information. Order data is stored securely and is never sold or shared with third parties for marketing purposes.</p>

        <p><strong className="text-foreground">Cookies:</strong> We use essential cookies for cart and account functionality, plus an age-verification cookie so you are not re-prompted. Analytics may be used to improve site performance.</p>

        <p><strong className="text-foreground">Your Rights:</strong> You may request a copy, correction, or deletion of your personal data at any time by contacting us.</p>

        <p><strong className="text-foreground">Contact:</strong> Privacy questions? Email info@aminofuellabs.com</p>
      </div>
    </main>
  </div>
);

export default PrivacyPolicy;
