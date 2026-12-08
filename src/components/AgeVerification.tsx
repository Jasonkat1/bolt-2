import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { isAgeVerified, isCrawler, setAgeVerified } from "@/lib/ageGate";
import headerLogo from "@/assets/header-logo-optimized.webp";
import headerLogoSmall from "@/assets/header-logo-small.webp";

export const AgeVerification = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  useEffect(() => {
    if (isCrawler() || isAgeVerified()) {
      window.dispatchEvent(new CustomEvent("age-verified"));
      return;
    }
    setIsOpen(true);
    document.documentElement.classList.add("age-gate-open");
    document.body.classList.add("age-gate-open");
    return () => {
      document.documentElement.classList.remove("age-gate-open");
      document.body.classList.remove("age-gate-open");
    };
  }, []);

  const handleConfirm = () => {
    setAgeVerified(rememberMe);
    setIsOpen(false);
    document.documentElement.classList.remove("age-gate-open");
    document.body.classList.remove("age-gate-open");
    window.dispatchEvent(new CustomEvent("age-verified"));
  };

  const handleDecline = () => {
    window.location.href = "https://www.google.com";
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background animate-fade-in">
      <div className="bg-card border border-border rounded-2xl p-8 md:p-12 max-w-md mx-4 text-center shadow-2xl animate-scale-in">
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <img 
            src={headerLogoSmall} 
            srcSet={`${headerLogoSmall} 1x, ${headerLogo} 2x`}
            alt="Amino Fuel Labs Logo" 
            className="w-16 h-16 rounded-xl object-contain"
            width={64}
            height={64}
            loading="eager"
            decoding="async"
          />
        </div>

        {/* Brand Name */}
        <p className="age-verify-title font-display text-3xl md:text-4xl tracking-wider mb-2">
          <span>AMINO FUEL</span> LABS
        </p>

        <p className="text-muted-foreground text-sm mb-8">
          Premium Peptides
        </p>

        {/* Age Question */}
        <div className="border-t border-b border-border py-6 mb-6">
          <p className="font-display text-xl text-foreground mb-2">
            Are you over 21 years of age?
          </p>
          <p className="text-sm text-muted-foreground">
            You must be 21 or older to enter this site
          </p>
        </div>

        {/* Buttons */}
        <div className="flex gap-4 mb-6">
          <Button
            variant="hero"
            size="lg"
            className="flex-1"
            onClick={handleConfirm}
          >
            Yes
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="flex-1"
            onClick={handleDecline}
          >
            No
          </Button>
        </div>

        {/* Remember Me */}
        <div className="flex items-center justify-center gap-2">
          <input
            type="checkbox"
            id="remember"
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.currentTarget.checked)}
            className="h-4 w-4 shrink-0 rounded-sm border border-primary accent-primary"
          />
          <label
            htmlFor="remember"
            className="text-sm text-muted-foreground cursor-pointer"
          >
            Remember me
          </label>
        </div>

      </div>
    </div>
  );
};
