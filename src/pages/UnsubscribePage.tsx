import { Link } from "@/lib/router-compat";
import { ArrowLeft, Mail } from "lucide-react";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";

const UnsubscribePage = () => (
  <div className="min-h-screen bg-background">
    <SEO
      title="Unsubscribe from Emails"
      description="Manage your Amino Fuel Labs email preferences or unsubscribe from cart reminder and promotional emails at any time. Changes apply immediately."
      canonical="/unsubscribe"
      noindex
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

    <main className="container mx-auto px-4 py-16 max-w-xl text-center">
      <h1 className="font-display text-3xl text-foreground mb-4">Unsubscribe from Emails</h1>
      <p className="text-muted-foreground text-sm mb-8 leading-relaxed">
        The fastest way to unsubscribe is the one-click link in the footer of any
        marketing email we send you. If you no longer have an email from us, send a
        quick note from the address you want removed and we will take care of it
        right away.
      </p>
      <Button asChild size="lg" className="mb-6">
        <a href="mailto:info@aminofuellabs.com?subject=Unsubscribe%20Request">
          <Mail className="w-4 h-4 mr-2" />
          Email info@aminofuellabs.com
        </a>
      </Button>
      <p className="text-muted-foreground text-xs">
        Order confirmations and receipts are transactional and will still be sent
        for any order you place.
      </p>
      <div className="mt-10">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-sm">
          <ArrowLeft className="w-4 h-4" />
          Back to Homepage
        </Link>
      </div>
    </main>
  </div>
);

export default UnsubscribePage;
