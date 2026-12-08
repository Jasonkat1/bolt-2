// About component - optimized with CSS animations
import { forwardRef } from "react";
import { Link } from "@/lib/router-compat";
import { ArrowRight, FlaskConical, FileCheck, ShoppingBag, HelpCircle, Phone, Mail } from "lucide-react";

export const About = forwardRef<HTMLElement>(function About(_, ref) {
  return (
    <section ref={ref} className="py-24 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[150px] -translate-y-1/2" />
      <div className="absolute top-1/2 right-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[150px] -translate-y-1/2" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left - Visual */}
          <div className="relative animate-fade-in">
            <div className="relative aspect-square max-w-lg mx-auto">
              {/* Glowing Background */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-accent/20 rounded-3xl" />
              
              {/* Main Visual */}
              <div className="absolute inset-8 rounded-2xl bg-card border border-border flex items-center justify-center">
                <div className="text-center">
                  <img 
                    src="/favicon.png" 
                    alt="Amino Fuel Labs Swirl Logo" 
                    className="w-32 h-32 mx-auto mb-6 drop-shadow-[0_0_20px_hsl(185_100%_50%_/_0.4)]"
                    width={128}
                    height={128}
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="font-display text-4xl text-foreground mb-2 text-3d">AMINO FUEL</div>
                  <p className="font-display text-2xl text-primary text-3d-cyan">LABS</p>
                </div>
              </div>

              {/* Floating Elements - using CSS animation */}
              <div className="absolute -top-4 -right-4 w-20 h-20 rounded-xl bg-neon-cyan/20 border border-neon-cyan/30 backdrop-blur-xs animate-bounce afl-bounce-3d" />
              <div className="absolute -bottom-4 -left-4 w-16 h-16 rounded-xl bg-neon-magenta/20 border border-neon-magenta/30 backdrop-blur-xs animate-bounce afl-bounce-4d" />
            </div>
          </div>

          {/* Right - Content */}
          <div className="animate-fade-in afl-fade-200">
            <h2 className="font-display text-5xl md:text-6xl mb-6">
              <span className="text-foreground text-3d">SCIENCE </span>
              <span className="text-white text-3d">MEETS PRECISION</span>
            </h2>
            <div className="space-y-6 text-white text-lg leading-relaxed">
              <p>
                At Amino Fuel Labs, we are dedicated to advancing scientific discovery by providing peptides of uncompromising quality, backed by years of rigorous research. Our operations are built on a foundation of proven science, and relentless attention to detail. Through strict quality-control protocols at every stage, we ensure each product consistently meets the exacting standards required for high-level research.
              </p>
              <p>
                Founded by researchers, Amino Fuel Labs was created to solve the challenges faced when sourcing reliable products. We recognize that purity, consistency, and reproducibility are essential—not optional. Every peptide is validated through advanced methodologies and subjected to comprehensive third-party testing to verify identity, purity, and integrity. The result is a dependable pharmaceutical-grade product our clients can trust.
              </p>
            </div>

            {/* Contact block (address removed per request) */}
            <div className="mt-8 p-6 rounded-lg bg-card border border-border">
              <h3 className="font-display text-xl text-foreground mb-4">Contact Amino Fuel Labs</h3>
              <ul className="space-y-3 text-muted-foreground">
                <li className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-primary" />
                  <a href="tel:+13479214436" className="hover:text-primary transition-colors">347-921-4436</a>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-primary" />
                  <a href="mailto:info@aminofuellabs.com" className="hover:text-primary transition-colors">info@aminofuellabs.com</a>
                </li>
              </ul>
            </div>

            {/* Quick Navigation Links - 3D Styled */}
            <div className="mt-8 grid grid-cols-2 gap-4">
              <Link 
                to="/#products" 
                className="flex items-center gap-3 p-5 rounded-lg bg-card border-2 border-neon-cyan/30 hover:border-neon-cyan/60 hover:shadow-[0_0_30px_hsl(185_100%_50%_/_0.3)] transition-all duration-300 group hover:-translate-y-1"
              >
                <ShoppingBag className="w-6 h-6 text-neon-cyan" />
                <span className="text-lg font-extrabold text-foreground group-hover:text-neon-cyan transition-colors">Browse Products</span>
                <ArrowRight className="w-5 h-5 ml-auto text-muted-foreground group-hover:text-neon-cyan group-hover:translate-x-1 transition-all" />
              </Link>
              <Link 
                to="/lab-reports" 
                className="flex items-center gap-3 p-5 rounded-lg bg-card border-2 border-neon-lime/30 hover:border-neon-lime/60 hover:shadow-[0_0_30px_hsl(85_100%_50%_/_0.3)] transition-all duration-300 group hover:-translate-y-1"
              >
                <FileCheck className="w-6 h-6 text-neon-lime" />
                <span className="text-lg font-extrabold text-foreground group-hover:text-neon-lime transition-colors">Lab Reports</span>
                <ArrowRight className="w-5 h-5 ml-auto text-muted-foreground group-hover:text-neon-lime group-hover:translate-x-1 transition-all" />
              </Link>
              <Link 
                to="/peptide-info" 
                className="flex items-center gap-3 p-5 rounded-lg bg-card border-2 border-neon-magenta/30 hover:border-neon-magenta/60 hover:shadow-[0_0_30px_hsl(320_100%_60%_/_0.3)] transition-all duration-300 group hover:-translate-y-1"
              >
                <FlaskConical className="w-6 h-6 text-neon-magenta" />
                <span className="text-lg font-extrabold text-foreground group-hover:text-neon-magenta transition-colors">Peptide Info</span>
                <ArrowRight className="w-5 h-5 ml-auto text-muted-foreground group-hover:text-neon-magenta group-hover:translate-x-1 transition-all" />
              </Link>
              <Link 
                to="/faq" 
                className="flex items-center gap-3 p-5 rounded-lg bg-card border-2 border-primary/30 hover:border-primary/60 hover:shadow-[0_0_30px_hsl(var(--primary)/0.3)] transition-all duration-300 group hover:-translate-y-1"
              >
                <HelpCircle className="w-6 h-6 text-primary" />
                <span className="text-lg font-extrabold text-foreground group-hover:text-primary transition-colors">FAQ</span>
                <ArrowRight className="w-5 h-5 ml-auto text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
