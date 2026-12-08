import { memo } from "react";
import { prefetchRoute } from "@/utils/routePrefetchers";
import { Button } from "@/components/ui/button";
import { productLinks } from "@/data/productLinks";

interface NavLink {
  href: string;
  label: string;
  isExternal?: boolean;
}

const MENU_PRIMARY: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/#products", label: "Shop" },
  { href: "/learn", label: "Research Library" },
  { href: "/lab-reports", label: "Lab Reports" },

  { href: "/wholesale", label: "Wholesale" },
  { href: "/blog", label: "Blog" },
  { href: "/faq", label: "FAQ" },
  { href: "/about", label: "About Us" },
  { href: "mailto:info@aminofuellabs.com", label: "Contact" },
  { href: "/cart", label: "Cart" },
];

const MENU_RESEARCH: NavLink[] = [
  { href: "/research-peptides-for-sale", label: "Buy Research Peptides Online" },
  { href: "/lab-tested-research-peptides", label: "Lab-Tested Research Peptides" },
  { href: "/research-peptides-for-sale", label: "Research Peptides for Sale" },
  { href: "/peptide-certificate-of-analysis", label: "COA Lab Reports" },
  { href: "/peptide-research-library", label: "Peptide Research Library" },
  { href: "/research-products", label: "All Research Products by Category" },
  { href: "/peptide-stacks-research", label: "Peptide Stacks Research" },
];

/** Top peptides previously shown in the footer "Shop by Peptide" section. */
const MENU_SHOP_BY_PEPTIDE: NavLink[] = [
  { href: "/peptides/retatrutide", label: "Buy Retatrutide" },
  { href: "/peptides/tirzepatide", label: "Buy Tirzepatide" },
  { href: "/peptides/bpc-157", label: "BPC-157 for Sale" },
  { href: "/peptides/tb-500", label: "Buy TB-500" },
  { href: "/peptides/ghk-cu", label: "Buy GHK-Cu" },
  { href: "/peptides/aod-9604", label: "Buy AOD-9604" },
  { href: "/peptides/nad-plus", label: "Buy NAD+" },
  { href: "/peptides/5-amino-1mq", label: "Buy 5-Amino-1MQ" },
];

/** All catalog research products — derived from the canonical catalog. */
const MENU_PRODUCTS: NavLink[] = productLinks.map((p) => ({
  href: p.href,
  label: `${p.name} Research Peptide`,
}));

const MENU_GUIDES: NavLink[] = [
  { href: "/peptide-info", label: "What Are Peptides? (Guide)" },
  { href: "/reconstitution-guide", label: "Reconstitution Calculator & Guide" },
  { href: "/peptide-storage-guide", label: "Peptide Storage Guide" },
  { href: "/peptide-stacking-protocols", label: "Peptide Stacking Protocols" },
  { href: "/retatrutide-vs-tirzepatide", label: "Retatrutide vs Tirzepatide" },
  { href: "/retatrutide-research-guide", label: "Retatrutide Research Guide" },
  { href: "/retatrutide-reconstitution-guide", label: "Retatrutide Reconstitution Guide" },
  { href: "/retatrutide-fda-approval-status", label: "Retatrutide Documentation Guide" },
  { href: "/retatrutide-cost-per-mg", label: "Retatrutide Cost per mg" },
  { href: "/bpc-157-vs-tb-500", label: "BPC-157 vs TB-500" },
  { href: "/bpc-157-for-sale", label: "BPC-157 for Sale" },
  { href: "/coa-tested-peptides", label: "COA Tested Peptides" },
  { href: "/nad-vs-nmn", label: "NAD vs NMN" },
  { href: "/mots-c-vs-aod-9604", label: "MOTS-C vs AOD-9604" },
  { href: "/semax-vs-selank", label: "Semax vs Selank" },
  { href: "/cjc-1295-vs-tesamorelin", label: "CJC-1295 vs Tesamorelin" },
];

const NAV_LINKS: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/#products", label: "Products" },
  { href: "/research-products", label: "All Research Products" },
  { href: "/learn", label: "Research Library" },
  { href: "/lab-reports", label: "Lab Reports" },

  { href: "/peptide-info", label: "Peptide Info" },
  { href: "/peptide-stacking-protocols", label: "Research Guides" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/blog", label: "Blog" },
  { href: "/wholesale", label: "Wholesale" },
  { href: "mailto:info@aminofuellabs.com", label: "Contact Us" },
];

export const DesktopMenuContent = memo(({ handleNavClick }: { handleNavClick: (e: React.MouseEvent<HTMLAnchorElement>, href: string) => void }) => (
  <>
    {MENU_PRIMARY.map((item) => (
      <a
        key={item.href}
        href={item.href}
        onClick={(e) => handleNavClick(e, item.href)}
        onMouseEnter={() => prefetchRoute(item.href)}
        className="block px-5 py-3 text-black hover:bg-gray-100 cursor-pointer"
      >
        {item.label}
      </a>
    ))}
    <div className="border-t border-gray-200 my-2" />
    <p className="dropdown-section-heading px-5 py-2 text-xs font-bold uppercase tracking-wider">Research Guides</p>
    {MENU_GUIDES.map((item) => (
      <a
        key={item.href}
        href={item.href}
        onClick={(e) => handleNavClick(e, item.href)}
        onMouseEnter={() => prefetchRoute(item.href)}
        className="block px-5 py-2 text-sm text-black hover:bg-gray-100 cursor-pointer"
      >
        {item.label}
      </a>
    ))}
    <div className="border-t border-gray-200 my-2" />
    <p className="dropdown-section-heading px-5 py-2 text-xs font-bold uppercase tracking-wider">Research Peptide Links</p>
    {MENU_RESEARCH.map((item) => (
      <a
        key={item.href}
        href={item.href}
        onClick={(e) => handleNavClick(e, item.href)}
        onMouseEnter={() => prefetchRoute(item.href)}
        className="block px-5 py-2 text-sm text-black hover:bg-gray-100 cursor-pointer"
      >
        {item.label}
      </a>
    ))}
    <div className="border-t border-gray-200 my-2" />
    <p className="dropdown-section-heading px-5 py-2 text-xs font-bold uppercase tracking-wider">Shop by Peptide</p>
    {MENU_SHOP_BY_PEPTIDE.map((item) => (
      <a
        key={item.href}
        href={item.href}
        onClick={(e) => handleNavClick(e, item.href)}
        onMouseEnter={() => prefetchRoute(item.href)}
        className="block px-5 py-2 text-sm text-black hover:bg-gray-100 cursor-pointer"
      >
        {item.label}
      </a>
    ))}
    <div className="border-t border-gray-200 my-2" />
    <p className="dropdown-section-heading px-5 py-2 text-xs font-bold uppercase tracking-wider">All Research Products</p>
    {MENU_PRODUCTS.map((item) => (
      <a
        key={item.href}
        href={item.href}
        onClick={(e) => handleNavClick(e, item.href)}
        onMouseEnter={() => prefetchRoute(item.href)}
        className="block px-5 py-2 text-sm text-black hover:bg-gray-100 cursor-pointer"
      >
        {item.label}
      </a>
    ))}
  </>
));

export const MobileMenuContent = memo(({ handleNavClick, closeMenu, scrollToProducts }: { 
  handleNavClick: (e: React.MouseEvent<HTMLAnchorElement>, href: string) => void,
  closeMenu: () => void,
  scrollToProducts: () => void
}) => (
  <div className="flex flex-col gap-4">
    {NAV_LINKS.map((link) => (
      <a
        key={link.href}
        href={link.href}
        target={link.isExternal ? "_blank" : undefined}
        rel={link.isExternal ? "noopener noreferrer" : undefined}
        onClick={(e) => {
          handleNavClick(e, link.href);
          closeMenu();
        }}
        onMouseEnter={() => {
          if (!link.isExternal && !link.href.startsWith("mailto:")) {
            prefetchRoute(link.href);
          }
        }}
        className="text-muted-foreground hover:text-primary transition-colors font-medium uppercase tracking-wide text-sm py-2 flex items-center gap-2"
      >
        {link.label}
      </a>
    ))}
    <Button 
      variant="hero" 
      className="mt-2"
      onClick={() => {
        closeMenu();
        scrollToProducts();
      }}
    >
      Shop Now
    </Button>
  </div>
));
