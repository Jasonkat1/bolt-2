import { useState, memo, useCallback, lazy, Suspense } from "react";
import { useLocation, useNavigate, Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { CartIcon, CloseIcon, MenuIcon, MicroscopeSearchIcon } from "@/components/icons/InlineIcons";
import headerLogo from "@/assets/header-logo-optimized.webp";
import headerLogoSmall from "@/assets/header-logo-small.webp";

// Lazy load menu contents to keep the initial bundle light
const DesktopMenuContent = lazy(() => import("./HeaderNavMenu").then(m => ({ default: m.DesktopMenuContent })));
const MobileMenuContent = lazy(() => import("./HeaderNavMenu").then(m => ({ default: m.MobileMenuContent })));
const GlobalSearch = lazy(() => import("./GlobalSearch"));

interface HeaderProps {
  announcementOffset?: boolean;
}

export const Header = memo(function Header({ announcementOffset = false }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchMounted, setSearchMounted] = useState(false);
  const { totalItems } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const handleInteraction = useCallback(() => {
    setHasInteracted(true);
  }, []);

  const handleLogoClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/', { replace: false });
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname, navigate]);

  const scrollToProducts = useCallback(() => {
    if (location.pathname !== '/') {
      navigate('/#products');
    } else {
      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.pathname, navigate]);

  const handleNavClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('http') || href.startsWith('mailto:')) return;
    e.preventDefault();
    if (href === '/') {
      if (location.pathname !== '/') navigate('/');
      else window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (href.includes('#')) {
      const [path, hash] = href.split('#');
      const targetPath = path || '/';
      if (location.pathname !== targetPath) {
        navigate(href);
        let attempts = 0;
        const tryScroll = () => {
          const el = document.getElementById(hash);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          else if (attempts++ < 40) setTimeout(tryScroll, 100);
        };
        setTimeout(tryScroll, 100);
      } else {
        const element = document.getElementById(hash);
        if (element) element.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(href);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname, navigate]);

  const openCart = useCallback(() => navigate("/cart"), [navigate]);
  const openSearch = useCallback(() => {
    setSearchMounted(true);
    setIsSearchOpen(true);
  }, []);
  const toggleMenu = useCallback(() => {
    handleInteraction();
    setIsMenuOpen(prev => !prev);
  }, [handleInteraction]);
  const closeMenu = useCallback(() => setIsMenuOpen(false), []);

  return (
    <header className={`afl-site-header fixed left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border ${announcementOffset ? "top-8" : "top-0"}`}>
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          <Link to="/" onClick={handleLogoClick} className="flex items-center gap-2 cursor-pointer" aria-label="Amino Fuel Labs home">
            <div className="flex items-center gap-3">
              <img 
                src={headerLogoSmall} 
                srcSet={`${headerLogoSmall} 1x, ${headerLogo} 2x`}
                alt="Amino Fuel Labs" 
                className="w-10 h-10 rounded-lg object-contain" 
                {...({ fetchPriority: "high" } as any)}
                width={40}
                height={40}
                decoding="async"
                loading="eager"
              />
              <span className="font-display text-lg sm:text-3xl tracking-wider text-foreground ml-2 text-3d-deep whitespace-nowrap">
                AMINO FUEL LABS
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 md:gap-6">
            <div className="hidden md:block relative group" onMouseEnter={handleInteraction} onTouchStart={handleInteraction}>
              <button
                type="button"
                aria-label="Open Amino Fuel Labs navigation menu"
                className="px-5 py-2 rounded-lg bg-gray-100 text-black font-semibold border border-gray-300 hover:bg-gray-200 transition"
              >
                Menu ▾
              </button>
              <div className="desktop-shop-menu shop-dropdown shop-menu absolute right-0 mt-3 w-80 bg-white text-black rounded-xl shadow-xl border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 max-h-[80vh] overflow-y-auto">
                {hasInteracted && (
                  <Suspense fallback={<div className="p-8 text-center text-muted-foreground">Loading menu...</div>}>
                    <DesktopMenuContent handleNavClick={handleNavClick} />
                  </Suspense>
                )}
              </div>
            </div>
            <Button 
              variant="ghost" 
              className="hidden md:flex h-10 px-5 py-2 rounded-lg bg-white text-black border border-gray-200 hover:bg-gray-100 hover:text-black font-semibold"
              onClick={scrollToProducts}
            >
              Shop Now
            </Button>
            <button onClick={toggleMenu} className="md:hidden p-2 text-foreground shrink-0" aria-label={isMenuOpen ? "Close menu" : "Open menu"} aria-expanded={isMenuOpen}>
              {isMenuOpen ? <CloseIcon className="h-6 w-6" aria-hidden="true" /> : <MenuIcon className="h-6 w-6" aria-hidden="true" />}
            </button>

            <Button
              variant="ghost"
              size="icon"
              className="relative shrink-0"
              onClick={openSearch}
              aria-label="Search the site"
              title="Search"
              aria-expanded={isSearchOpen}
            >
              <MicroscopeSearchIcon className="h-5 w-5" aria-hidden="true" />
            </Button>

            <Button variant="ghost" size="icon" className="relative order-last shrink-0" onClick={openCart} aria-label={`Shopping cart${totalItems > 0 ? `, ${totalItems} items` : ''}`}>
              <CartIcon className="h-5 w-5" aria-hidden="true" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-neon-cyan text-background text-xs font-bold rounded-full flex items-center justify-center" aria-hidden="true">
                  {totalItems}
                </span>
              )}
            </Button>
          </div>
        </div>

        {isMenuOpen && (
          <nav className="md:hidden py-4 border-t border-border animate-fade-in" aria-label="Mobile navigation">
            <Suspense fallback={<div className="p-4 text-center text-muted-foreground">Loading...</div>}>
              <MobileMenuContent handleNavClick={handleNavClick} closeMenu={closeMenu} scrollToProducts={scrollToProducts} />
            </Suspense>
          </nav>
        )}
      </div>

      {searchMounted && (
        <Suspense fallback={null}>
          <GlobalSearch open={isSearchOpen} onOpenChange={setIsSearchOpen} />
        </Suspense>
      )}
    </header>
  );
});
