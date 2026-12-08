import { forwardRef } from "react";
import { Link } from "@/lib/router-compat";
import { ArrowRight, BookOpen, Beaker, Microscope, FlaskConical, Dna, Activity } from "lucide-react";

export const TopicalAuthority = forwardRef<HTMLElement>(function TopicalAuthority(_, ref) {
  const researchCategories = [
    {
      icon: Dna,
      title: "Regenerative Peptides",
      description: "BPC-157, TB-500, and tissue repair research compounds",
      topics: ["Wound healing mechanisms", "Tissue regeneration", "Recovery protocols"],
      link: "/blog",
      color: "text-neon-cyan"
    },
    {
      icon: Activity,
      title: "Metabolic Research",
      description: "GLP-1 agonists and metabolic pathway modulators",
      topics: ["Weight management", "Glucose regulation", "Appetite signaling"],
      link: "/blog",
      color: "text-neon-lime"
    },
    {
      icon: FlaskConical,
      title: "Growth Hormone Secretagogues",
      description: "CJC-1295, Ipamorelin, and GHRH/GHRP research",
      topics: ["HGH stimulation", "IGF-1 pathways", "Cellular regeneration"],
      link: "/blog",
      color: "text-neon-magenta"
    },
    {
      icon: Microscope,
      title: "Cognitive & Neuroprotection",
      description: "Dihexa, Semax, and neural research peptides",
      topics: ["Neuroplasticity", "Cognitive enhancement", "Neuroprotective mechanisms"],
      link: "/blog",
      color: "text-primary"
    },
    {
      icon: Beaker,
      title: "Anti-Aging Research",
      description: "Epitalon, GHK-Cu, and longevity compounds",
      topics: ["Telomere biology", "Skin regeneration", "Cellular senescence"],
      link: "/blog",
      color: "text-neon-cyan"
    },
    {
      icon: BookOpen,
      title: "Research Protocols",
      description: "Laboratory guides and handling procedures",
      topics: ["Reconstitution methods", "Storage guidelines", "Dosing calculations"],
      link: "/blog",
      color: "text-neon-lime"
    }
  ];

  return (
    <section ref={ref} id="topical-authority" className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-card/20 to-background" />
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[150px] -translate-y-1/2" />
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 mb-6">
            <BookOpen className="w-4 h-4 text-accent" />
            <span className="text-sm text-accent font-medium">Research Knowledge Hub</span>
          </div>
          <h2 className="font-display text-4xl md:text-5xl mb-6">
            <span className="text-foreground">COMPREHENSIVE </span>
            <span className="text-white">PEPTIDE RESEARCH</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Explore our extensive library of peer-reviewed research, detailed compound profiles, 
            and laboratory protocols. We cover every aspect of peptide science to support your research goals.
          </p>
        </div>

        {/* Research Categories Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12 afl-stagger-100">
          {researchCategories.map((category) => (
            <Link
              key={category.title}
              to={category.link}
              aria-label={`Explore ${category.title} research articles`}
              className="group p-6 rounded-2xl bg-card border border-border hover:border-primary/30 transition-all duration-300 animate-fade-in"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-card border border-border flex items-center justify-center ${category.color}`}>
                  <category.icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg text-foreground mb-2 group-hover:text-primary transition-colors">
                {category.title}
              </h3>
              <p className="text-muted-foreground text-sm mb-4">{category.description}</p>
              <ul className="flex flex-wrap gap-2" aria-label={`Topics in ${category.title}`}>
                {category.topics.map((topic) => (
                  <li 
                    key={topic} 
                    className="px-2 py-1 text-xs rounded-full bg-muted/50 text-muted-foreground"
                  >
                    {topic}
                  </li>
                ))}
              </ul>
            </Link>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center animate-fade-in afl-fade-600">
          <Link 
            to="/blog"
            aria-label="Browse all peptide research articles"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-primary to-accent text-black font-semibold hover:opacity-90 transition-opacity"
          >
            <BookOpen className="w-5 h-5" aria-hidden="true" />
            Explore All Research Articles
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
});
