import { useEffect, useState } from "react";
import { X, Sparkles, Mail } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

export const WelcomePromo = ({ initialOpen = false }: { initialOpen?: boolean }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  // Everyone who signs up gets the sitewide 20OFF code (20% off any order).
  const promoCode = "20OFF";
  const { toast } = useToast();

  // Show the Daily Deal after 3 seconds on the page.
  useEffect(() => {
    if (!initialOpen) return;
    const timer = window.setTimeout(() => setIsOpen(true), 3000);
    return () => window.clearTimeout(timer);
  }, [initialOpen]);


  if (!isOpen) return null;

  const copyCode = () => {
    navigator.clipboard?.writeText(promoCode).catch(() => {});
    toast({ title: "Code copied!", description: `${promoCode} is ready at checkout.` });
    // Close the popup shortly after copying so the customer sees the confirmation.
    window.setTimeout(() => {
      setIsOpen(false);
      try {
        sessionStorage.setItem("welcome-promo-dismissed", "true");
      } catch {
        /* storage unavailable */
      }
    }, 1200);
  };

  const subscribe = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast({ title: "Enter a valid email", variant: "destructive" });
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("checkout_emails").insert({
      email: trimmed,
      marketing_opt_in: true,
      source: "welcome-popup",
    });
    setSaving(false);
    if (error) {
      toast({ title: "Couldn't save email", description: "Please try again.", variant: "destructive" });
      return;
    }
    setSubscribed(true);
    toast({ title: "You're in!", description: "Special sales & promotions coming your way." });
  };

  return (
    <div
      className="fixed top-24 left-4 right-4 z-[90] flex justify-center pointer-events-none sm:left-auto sm:right-4 sm:max-w-sm animate-in fade-in slide-in-from-top-4 duration-500"
      role="dialog"
      aria-label="Welcome promo"
    >
      <div className="relative w-full max-w-sm pointer-events-auto">
        <div className="relative bg-card border border-primary/40 rounded-lg shadow-[0_8px_32px_-8px_hsl(var(--primary)/0.3)] overflow-hidden animate-flash-glow">
          {/* Brand gradient wash */}
          <div
            className="afl-welcome-wash absolute inset-0 opacity-20 pointer-events-none"
            aria-hidden="true"
          />

          {/* Punched hole with logo */}
          <div className="relative flex justify-center pt-3">
            <div className="w-8 h-8 rounded-full bg-background border-2 border-primary/60 shadow-inner flex items-center justify-center overflow-hidden">
              <img
                src="/logo.webp"
                alt="Amino Fuel Labs"
                width={28}
                height={28}
                className="w-7 h-7 object-contain"
              />
            </div>
          </div>
          <div className="relative mx-6 mt-2 border-t-2 border-dashed border-primary/40" />

          <button
            onClick={() => {
              setIsOpen(false);
              try {
                sessionStorage.setItem("welcome-promo-dismissed", "true");
              } catch {
                /* storage unavailable */
              }
            }}
            className="absolute top-2 right-2 z-10 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="relative px-6 py-5 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="font-display text-lg font-bold tracking-[0.25em] uppercase text-primary animate-text-flash motion-reduce:animate-none">
                Daily Deal
              </span>
              <Sparkles className="w-4 h-4 text-primary" />
            </div>

            <p className="font-display text-2xl sm:text-3xl tracking-wide leading-tight mb-4 text-white">
              Receive 20% off your order!
            </p>

            {subscribed ? (
              <>
                <button
                  onClick={copyCode}
                  className="w-full px-4 py-2 rounded-md border-2 border-dashed border-primary/60 bg-primary/10 text-primary font-mono text-base tracking-[0.2em] font-bold hover:bg-primary/20 transition-colors"
                >
                  {promoCode}
                </button>
                <p className="mt-2 text-[10px] uppercase tracking-wider text-muted-foreground">
                  Tap to copy — use at checkout
                </p>
              </>
            ) : (
              <p className="text-xs text-muted-foreground mb-1">
                Enter your email below to reveal your promo code
              </p>
            )}

            {/* Email capture for special sales & promotions */}
            <div className="mt-4 pt-4 border-t border-dashed border-primary/30">
              {subscribed ? (
                <p className="text-sm text-primary font-medium flex items-center justify-center gap-1.5">
                  <Mail className="w-4 h-4" /> You're on the list!
                </p>
              ) : (
                <>
                  <p className="text-xs text-primary mb-2">
                    Get special sales &amp; promotions
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && subscribe()}
                      placeholder="Your email"
                      aria-label="Email for promotions"
                      className="flex-1 min-w-0 h-9 px-3 rounded-md bg-background border border-border text-sm text-primary placeholder:text-primary/60 focus:outline-hidden focus:ring-1 focus:ring-primary"
                    />
                    <button
                      onClick={subscribe}
                      disabled={saving}
                      className="h-9 px-3 rounded-md bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider hover:bg-primary/90 transition-colors disabled:opacity-50"
                    >
                      {saving ? "…" : "Join"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomePromo;