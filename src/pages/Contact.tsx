import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Link } from "@/lib/router-compat";
import { Mail, Phone } from "lucide-react";

export default function Contact() {
  return <>
    <Header />
    <main className="min-h-screen bg-background pt-32 pb-20">
      <div className="container mx-auto max-w-3xl px-4">
        <img src="/favicon.png" alt="Amino Fuel Labs" width={64} height={64} className="mb-6" />
        <h1 className="font-display text-4xl text-foreground mb-6">Contact Amino Fuel Labs</h1>
        <p className="text-muted-foreground text-lg mb-10">For order help, product questions, Certificates of Analysis or wholesale inquiries, contact our team.</p>
        <div className="space-y-6 border-y border-border py-8">
          <a href="mailto:info@aminofuellabs.com" className="flex items-center gap-3 text-primary break-all"><Mail className="h-5 w-5 shrink-0" />info@aminofuellabs.com</a>
          <a href="tel:+13479214436" className="flex items-center gap-3 text-primary"><Phone className="h-5 w-5 shrink-0" />347-921-4436</a>
        </div>
        <p className="text-muted-foreground mt-8">For order inquiries, include your order number and the email address used at checkout.</p>
        <div className="flex flex-wrap gap-x-6 gap-y-3 mt-8 text-primary">
          <Link to="/faq">Frequently asked questions</Link>
          <Link to="/coa">Certificates of Analysis</Link>
          <Link to="/wholesale">Wholesale inquiries</Link>
        </div>
      </div>
    </main>
    <Footer />
  </>;
}