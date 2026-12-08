import { forwardRef } from "react";
import { Shield, Award, Users, CheckCircle, FlaskConical, GraduationCap, FileCheck, BadgeCheck } from "lucide-react";
import { activeProductCount } from "@/data/verifiedClaims";

export const EEAT = forwardRef<HTMLElement>(function EEAT(_, ref) {
  const eeatPillars = [
    {
      icon: FlaskConical,
      title: "Experience",
      description: "Over 10 years of hands-on peptide synthesis and research compound development",
      highlights: ["10,000+ orders fulfilled", "Direct researcher partnerships", "Real-world lab applications"]
    },
    {
      icon: GraduationCap,
      title: "Expertise",
      description: "Our team includes PhD biochemists and certified laboratory professionals",
      highlights: ["PhD-level quality oversight", "Advanced synthesis protocols", "Continuous R&D investment"]
    },
    {
      icon: Award,
      title: "Authoritativeness",
      description: "Recognized supplier trusted by research institutions worldwide",
      highlights: ["Academic research citations", "Industry certifications", "Peer-reviewed protocols"]
    },
    {
      icon: Shield,
      title: "Trustworthiness",
      description: "Transparent testing, verified purity, and consistent quality standards",
      highlights: ["Third-party COA verification", "99%+ purity guarantee", "Full batch traceability"]
    }
  ];

  return (
    <section ref={ref} className="py-24 relative overflow-hidden bg-card/30">
      {/* Background Elements */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[200px]" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-accent/5 rounded-full blur-[150px]" />
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <BadgeCheck className="w-4 h-4 text-primary" />
            <span className="text-sm text-primary font-medium">Quality You Can Trust</span>
          </div>
          <h2 className="font-display text-4xl md:text-5xl mb-6">
            <span className="text-foreground text-3d">WHY RESEARCHERS </span>
            <span className="text-white text-3d">TRUST US</span>
          </h2>
          <p className="text-white text-lg">
            Our commitment to E-E-A-T principles ensures you receive research-grade compounds 
            backed by genuine expertise, transparent practices, and verified quality.
          </p>
        </div>

        {/* E-E-A-T Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16 afl-stagger-100">
          {eeatPillars.map((pillar) => (
            <div 
              key={pillar.title}
              className="group p-6 rounded-2xl bg-card border border-border hover:border-primary/30 transition-all duration-300 animate-fade-in"
            >
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <pillar.icon className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-display text-xl text-foreground mb-2 text-3d-emboss">{pillar.title}</h3>
              <p className="text-muted-foreground text-sm mb-4">{pillar.description}</p>
              <ul className="space-y-2">
                {pillar.highlights.map((highlight) => (
                  <li key={highlight} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <CheckCircle className="w-3 h-3 text-neon-lime flex-shrink-0" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Trust Indicators Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 rounded-2xl bg-background border border-border">
          <div className="text-center p-4">
            <div className="font-display text-3xl text-3d-cyan mb-1">HPLC</div>
            <div className="text-xs text-muted-foreground">Purity Reported Per Lot</div>
          </div>
          <div className="text-center p-4">
            <div className="font-display text-3xl text-3d-cyan mb-1">COA</div>
            <div className="text-xs text-muted-foreground">Matched to Each Lot</div>
          </div>
          <div className="text-center p-4">
            <div className="font-display text-3xl text-3d-cyan mb-1">{activeProductCount()}</div>
            <div className="text-xs text-muted-foreground">Research Peptides</div>
          </div>
          <div className="text-center p-4">
            <div className="font-display text-3xl text-3d-cyan mb-1">MS</div>
            <div className="text-xs text-muted-foreground">Identity Confirmed</div>
          </div>
        </div>
      </div>
    </section>
  );
});
