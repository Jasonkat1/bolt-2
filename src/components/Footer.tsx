import { forwardRef, type ReactNode } from "react";
import { Link } from "@/lib/router-compat";
import { Mail, Twitter, Youtube, FlaskConical, FileCheck, HelpCircle, Users, ShoppingBag, Microscope, Phone, MessageSquare } from "lucide-react";
import { prefetchRoute } from "@/utils/routePrefetchers";
import { CATEGORY_HUB_LINKS } from "@/data/categoryHubLinks";
import { HOME_PRODUCT_LINKS, HOME_RESOURCE_LINKS } from "@/data/homeCrawlLinks";

/** Sitewide comparison/handling guide links (restored from the pre-migration footer). */
const FOOTER_GUIDE_LINKS: ReadonlyArray<{ href: string; label: string }> = [
  { href: "/retatrutide-vs-tirzepatide", label: "Retatrutide vs Tirzepatide" },
  { href: "/bpc-157-vs-tb-500", label: "BPC-157 vs TB-500" },
  { href: "/nad-vs-nmn", label: "NAD vs NMN" },
  { href: "/mots-c-vs-aod-9604", label: "MOTS-C vs AOD-9604" },
  { href: "/semax-vs-selank", label: "Semax vs Selank" },
  { href: "/cjc-1295-vs-tesamorelin", label: "CJC-1295 vs Tesamorelin" },
  { href: "/kpv-vs-bpc-157", label: "KPV vs BPC-157" },
  { href: "/epithalon-vs-mots-c", label: "Epithalon vs MOTS-C" },
  { href: "/peptide-storage-guide", label: "Peptide Storage Guide" },
  { href: "/peptide-stacking-protocols", label: "Peptide Stacking Protocols" },
  { href: "/reconstitution-guide", label: "Peptide Reconstitution Calculator" },
];




const PrefetchLink = ({ to, children, className }: { to: string; children: ReactNode; className?: string }) => (
  <Link to={to} className={className} onMouseEnter={() => prefetchRoute(to)}>
    {children}
  </Link>
);

export const Footer = forwardRef<HTMLElement>(function Footer(_, ref) {
  return (
    <footer ref={ref} className="relative z-10 bg-transparent border-t border-border py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {/* Brand */}
          <div>
            <PrefetchLink to="/" className="flex items-center gap-3 mb-6">
              <img
                src="/favicon.png"
                alt="Amino Fuel Labs Logo"
                className="w-10 h-10"
                width={40}
                height={40}
                loading="lazy"
                decoding="async"
              />
              <span className="font-display text-xl tracking-wider text-white">AMINO FUEL LABS</span>
            </PrefetchLink>
            <p className="text-white text-sm leading-relaxed mb-6">
              Premium <PrefetchLink to="/peptide-info" className="text-white hover:underline">research peptides</PrefetchLink> lab-verified with 99%+ purity.
            </p>
            <div className="flex gap-4">
              <a href="https://twitter.com/AminoFuelLabs" target="_blank" rel="noopener noreferrer" aria-label="Follow us on Twitter" className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-white hover:text-primary hover:bg-primary/10 transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="https://youtube.com/@AminoFuelLabs" target="_blank" rel="noopener noreferrer" aria-label="Subscribe on YouTube" className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-white hover:text-primary hover:bg-primary/10 transition-colors">
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-lg text-white mb-6">QUICK LINKS</h3>
            <ul className="space-y-3">
              <li>
                <PrefetchLink to="/research-peptides-for-sale" className="ft-q">
                  <ShoppingBag className="w-4 h-4" /> Products
                </PrefetchLink>
              </li>
              <li>
                <PrefetchLink to="/peptide-info" className="ft-q">
                  <FlaskConical className="w-4 h-4" /> What Are Peptides
                </PrefetchLink>
              </li>
              <li>
                <PrefetchLink to="/lab-reports" className="ft-q">
                  <FileCheck className="w-4 h-4" /> Lab Reports & COAs
                </PrefetchLink>
              </li>
              <li>
                <PrefetchLink to="/about" className="ft-q">
                  <Microscope className="w-4 h-4" /> Why Choose Us
                </PrefetchLink>
              </li>
              <li>
                <PrefetchLink to="/about" className="ft-q">
                  <Users className="w-4 h-4" /> About Us
                </PrefetchLink>
              </li>
              <li>
                <PrefetchLink to="/faq" className="ft-q">
                  <HelpCircle className="w-4 h-4" /> FAQ
                </PrefetchLink>
              </li>
              <li>
                <PrefetchLink to="/wholesale" className="ft-q">
                  <ShoppingBag className="w-4 h-4" /> Wholesale
                </PrefetchLink>
              </li>
              <li>
                <PrefetchLink to="/connect" className="ft-q">
                  <MessageSquare className="w-4 h-4" /> Connect an AI Assistant
                </PrefetchLink>
              </li>
            </ul>
          </div>


          {/* Contact & Resources */}
          <div id="contact">
            <h3 className="font-display text-lg text-white mb-6">CONTACT & RESOURCES</h3>
            <ul className="space-y-4 mb-6">
              <li className="flex items-center gap-3 text-white text-sm">
                <Mail className="w-5 h-5 text-primary" />
                <a href="mailto:info@aminofuellabs.com" className="hover:text-primary transition-colors">info@aminofuellabs.com</a>
              </li>
              <li className="flex items-center gap-3 text-white text-sm">
                <Phone className="w-5 h-5 text-primary" />
                <a href="tel:+13479214436" className="hover:text-primary transition-colors">347-921-4436</a>
              </li>
            </ul>
            
            <h4 className="font-semibold text-white text-sm mb-3">Research Resources</h4>
            <ul className="space-y-2">
              <li><PrefetchLink to="/blog" className="ft-s">Blog</PrefetchLink></li>
              <li><PrefetchLink to="/peptide-info" className="ft-s">Peptide Research Guide</PrefetchLink></li>
              <li><PrefetchLink to="/faq#reconstitution" className="ft-s">Reconstitution Instructions</PrefetchLink></li>
              <li><PrefetchLink to="/lab-reports" className="ft-s">Certificate of Analysis</PrefetchLink></li>
              <li><PrefetchLink to="/faq#storage" className="ft-s">Storage Guidelines</PrefetchLink></li>
            </ul>
          </div>
        </div>

        {/* Browse research peptides & resources */}
        <section aria-labelledby="footer-products-heading" className="mt-12 pt-8 border-t border-border">
          <h2 id="footer-products-heading" className="text-sm font-semibold uppercase tracking-wide text-white mb-3">
            Browse research peptides
          </h2>
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm mb-6">
            {HOME_PRODUCT_LINKS.map((l) => (
              <li key={l.href}>
                <PrefetchLink to={l.href} className="ft-u">
                  {l.label}
                </PrefetchLink>
              </li>
            ))}
          </ul>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white mb-3">
            Research resources
          </h2>
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm mb-6">
            {HOME_RESOURCE_LINKS.map((l) => (
              <li key={l.href}>
                <PrefetchLink to={l.href} className="ft-u">
                  {l.label}
                </PrefetchLink>
              </li>
            ))}
          </ul>
        </section>

        {/* Browse research categories */}
        <section aria-labelledby="footer-categories-heading" className="mt-12 pt-8 border-t border-border">
          <h2 id="footer-categories-heading" className="text-xl font-semibold text-white mb-2">
            Browse research categories
          </h2>
          <p className="text-sm text-white mb-6 max-w-3xl">
            Every category below is built from the live catalog. Each compound links to its product page and its lot-matched Certificate of Analysis. Laboratory research use only.
          </p>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 text-sm mb-6">
            {CATEGORY_HUB_LINKS.map((c) => (
              <li key={c.slug}>
                <PrefetchLink to={`/research-peptides/${c.slug}`} className="ft-a">
                  {c.label} research peptides
                </PrefetchLink>
              </li>
            ))}
          </ul>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <li><PrefetchLink to="/research-products" className="ft-a">Full catalog</PrefetchLink></li>
            <li><PrefetchLink to="/editorial-policy" className="ft-a">Editorial policy</PrefetchLink></li>
            <li><PrefetchLink to="/contact" className="ft-a">Contact</PrefetchLink></li>
          </ul>

        </section>

        {/* Research guides — sitewide internal links to comparison and handling guides */}
        <section aria-labelledby="footer-guides-heading" className="mt-12 pt-8 border-t border-border">
          <h2 id="footer-guides-heading" className="text-sm font-semibold uppercase tracking-wide text-white mb-3">
            Research guides
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2 text-sm">
            {FOOTER_GUIDE_LINKS.map((l) => (
              <li key={l.href}>
                <PrefetchLink to={l.href} className="ft-a">
                  {l.label}
                </PrefetchLink>
              </li>
            ))}
          </ul>
        </section>




        <div className="border-t border-border mt-12 pt-8">
          <div className="flex flex-col items-center justify-center gap-4 text-center">
            <p className="text-white text-sm">
              © {new Date().getFullYear()} Amino Fuel Labs. All rights reserved. |
              <PrefetchLink to="/research-peptides-for-sale" className="text-white hover:underline mx-1">Research Peptides</PrefetchLink> |
              <PrefetchLink to="/peptide-info" className="text-white hover:underline mx-1">What Are Peptides</PrefetchLink> |
              <PrefetchLink to="/lab-reports" className="text-white hover:underline mx-1">Lab Tested</PrefetchLink> |
              <PrefetchLink to="/faq" className="text-white hover:underline mx-1">FAQ</PrefetchLink>
            </p>
            <nav aria-label="Legal links" className="flex flex-wrap justify-center gap-6">
              <PrefetchLink to="/terms" className="ft-s">Terms of Service</PrefetchLink>
              <PrefetchLink to="/privacy-policy" className="ft-s">Privacy Policy</PrefetchLink>
              <PrefetchLink to="/refund-policy" className="ft-s">Refund Policy</PrefetchLink>
              <PrefetchLink to="/disclaimer" className="ft-s">Disclaimer</PrefetchLink>
            </nav>

          </div>
        </div>
      </div>
    </footer>
  );
});
