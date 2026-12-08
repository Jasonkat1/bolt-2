// FAQ component - optimized without framer-motion to prevent forced reflows
import { forwardRef, useEffect, useState } from "react";
import { useLocation } from "@/lib/router-compat";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { Link } from "@/lib/router-compat";

interface FAQItem {
  slug: string;
  question: string;
  answer: React.ReactNode;
}

const faqs: FAQItem[] = [
  {
    slug: "purity",
    question: "What is the purity of your peptides?",
    answer: (
      <span>
        All our peptides are manufactured to 99%+ purity standards. Each batch undergoes rigorous HPLC and Mass Spectrometry testing, and we provide certificates of analysis with every order. 
        <Link to="/lab-reports" className="text-primary hover:underline ml-1">View our lab reports →</Link>
      </span>
    ),
  },
  {
    slug: "reconstitution",
    question: "How do I reconstitute peptides?",
    answer: (
      <span>
        To reconstitute lyophilized peptides: 1) Remove the flip-off cap and wipe the rubber stopper with an alcohol swab. 2) Use bacteriostatic water (BAC water) for reconstitution—draw the desired amount into a sterile syringe. 3) Inject the BAC water slowly down the inside wall of the vial, allowing it to gently flow onto the powder. 4) Do NOT shake—gently swirl or let it sit for 5-10 minutes until fully dissolved. 5) The solution should be clear with no visible particles. Typical reconstitution uses 1-2mL of BAC water per vial, depending on desired concentration. 
        <Link to="/peptide-info" className="text-primary hover:underline ml-1">Read the peptide information &amp; handling guide →</Link>
      </span>
    ),
  },
  {
    slug: "storage",
    question: "How should I store reconstituted peptides?",
    answer: (
      <span>
        Lyophilized (unreconstituted) peptides should be stored at -20°C for long-term storage (up to 2 years) or 2-8°C (refrigerated) for short-term storage (several months). Once reconstituted with bacteriostatic water, peptides must be refrigerated at 2-8°C and used within 4-6 weeks. Always protect peptides from light and avoid repeated freeze-thaw cycles. Never freeze reconstituted peptides as this can degrade the compound. 
        <Link to="/#products" className="text-primary hover:underline ml-1">Browse our products →</Link>
      </span>
    ),
  },
  {
    slug: "bac-water",
    question: "What is bacteriostatic water and why is it important?",
    answer: "Bacteriostatic water (BAC water) is sterile water containing 0.9% benzyl alcohol, which inhibits bacterial growth. It's essential for reconstituting peptides because it prevents contamination and extends the usable life of your reconstituted peptide to 4-6 weeks when refrigerated. Do not use regular sterile water or saline, as these lack preservatives and the peptide must be used within 24-48 hours.",
  },
  {
    slug: "shipping",
    question: "How are your peptides shipped?",
    answer: (
      <span>
        Orders are processed same-day and typically arrive within 2-5 business days depending on your location. 
        <Link to="/about" className="text-primary hover:underline ml-1">See why researchers trust us →</Link>
      </span>
    ),
  },
  {
    slug: "research-use",
    question: "Are your products for human consumption?",
    answer: (
      <span>
        No. All products sold by Amino Fuel Labs are strictly for research and laboratory use only. They are not intended for human consumption, veterinary use, or any therapeutic application. 
        <Link to="/about" className="text-primary hover:underline ml-1">Learn about our mission →</Link>
      </span>
    ),
  },
  {
    slug: "coa",
    question: "Do you provide certificates of analysis?",
    answer: (
      <span>
        Yes, every product comes with a complete certificate of analysis (COA) showing HPLC purity testing, mass spectrometry verification, and amino acid analysis results. 
        <Link to="/lab-reports" className="text-primary hover:underline ml-1">View sample COAs →</Link>
      </span>
    ),
  },
  {
    slug: "payments",
    question: "What payment methods do you accept?",
    answer: (
      <span>
        We accept all major credit cards, cryptocurrency, and bank transfers. All transactions are processed securely with industry-standard encryption. 
        <Link to="/checkout" className="text-primary hover:underline ml-1">Start shopping →</Link>
      </span>
    ),
  },
  {
    slug: "international",
    question: "Do you offer international shipping?",
    answer: (
      <span>
        Yes, we ship to most countries worldwide. International orders are shipped via express courier with full tracking. 
        <a href="mailto:info@aminofuellabs.com" className="text-primary hover:underline ml-1">Contact us for details →</a>
      </span>
    ),
  },
];

// Simple fade-in wrapper without framer-motion for initial render - wrapped in forwardRef
const FadeInSection = forwardRef<HTMLDivElement, { children: React.ReactNode; className?: string }>(
  function FadeInSection({ children, className = "" }, ref) {
    return <div ref={ref} className={`animate-fade-in ${className}`}>{children}</div>;
  }
);

export const FAQ = forwardRef<HTMLElement>(function FAQ(_, ref) {
  const location = useLocation();
  const [openItem, setOpenItem] = useState<string>("");

  useEffect(() => {
    const hash = location.hash.replace("#", "");
    if (!hash) return;
    const match = faqs.find((f) => f.slug === hash);
    if (!match) return;
    setOpenItem(match.slug);
    requestAnimationFrame(() => {
      const el = document.getElementById(`faq-${match.slug}`);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [location.hash]);

  return (
    <section ref={ref} className="py-24 bg-muted/20 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
      
      <div className="container mx-auto px-4 relative z-10">
        <FadeInSection className="text-center mb-16">
          <h2 className="font-display text-5xl md:text-7xl mb-4">
            <span className="text-white text-3d">FREQUENTLY </span>
            <span className="text-white text-3d">ASKED</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Got questions? We've got answers. Find everything you need to know about our products and services.
          </p>
        </FadeInSection>

        <FadeInSection className="max-w-3xl mx-auto">
          <Accordion
            type="single"
            collapsible
            value={openItem}
            onValueChange={setOpenItem}
            className="space-y-4"
          >
            {faqs.map((faq) => (
              <AccordionItem
                key={faq.slug}
                id={`faq-${faq.slug}`}
                value={faq.slug}
                className="bg-card border border-border rounded-xl px-6 data-[state=open]:border-primary/30 transition-colors"
              >
                <AccordionTrigger className="font-display text-xl text-foreground hover:text-primary py-6">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed pb-6">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </FadeInSection>
      </div>
    </section>
  );
});
