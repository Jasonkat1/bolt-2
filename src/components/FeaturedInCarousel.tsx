import { memo } from "react";

function GoogleLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 272 92" className={className} role="img" aria-label="Google">
      <path d="M115.75 47.18c0 12.77-9.99 22.18-22.25 22.18s-22.25-9.41-22.25-22.18C71.25 34.32 81.24 25 93.5 25s22.25 9.32 22.25 22.18zm-9.74 0c0-7.98-5.79-13.44-12.51-13.44S80.99 39.2 80.99 47.18c0 7.9 5.79 13.44 12.51 13.44s12.51-5.55 12.51-13.44z" fill="#EA4335"/>
      <path d="M163.75 47.18c0 12.77-9.99 22.18-22.25 22.18s-22.25-9.41-22.25-22.18c0-12.85 9.99-22.18 22.25-22.18s22.25 9.32 22.25 22.18zm-9.74 0c0-7.98-5.79-13.44-12.51-13.44s-12.51 5.46-12.51 13.44c0 7.9 5.79 13.44 12.51 13.44s12.51-5.55 12.51-13.44z" fill="#FBBC05"/>
      <path d="M209.75 26.34v39.82c0 16.38-9.66 23.07-21.08 23.07-10.75 0-17.22-7.19-19.66-13.07l8.48-3.53c1.51 3.61 5.21 7.87 11.17 7.87 7.31 0 11.84-4.51 11.84-13v-3.19h-.34c-2.18 2.69-6.38 5.04-11.68 5.04-11.09 0-21.25-9.66-21.25-22.09 0-12.52 10.16-22.26 21.25-22.26 5.29 0 9.49 2.35 11.68 4.96h.34v-3.61h9.25zm-8.56 20.92c0-7.81-5.21-13.52-11.84-13.52-6.72 0-12.35 5.71-12.35 13.52 0 7.73 5.63 13.36 12.35 13.36 6.63 0 11.84-5.63 11.84-13.36z" fill="#4285F4"/>
      <path d="M225 3v65h-9.5V3h9.5z" fill="#34A853"/>
      <path d="M262.02 54.48l7.56 5.04c-2.44 3.61-8.32 9.83-18.48 9.83-12.6 0-22.01-9.74-22.01-22.18 0-13.19 9.49-22.18 20.92-22.18 11.51 0 17.14 9.16 18.98 14.11l1.01 2.52-29.65 12.28c2.27 4.45 5.8 6.72 10.75 6.72 4.96 0 8.4-2.44 10.92-6.14zm-23.27-7.98l19.82-8.23c-1.09-2.77-4.37-4.7-8.23-4.7-4.95 0-11.84 4.37-11.59 12.93z" fill="#EA4335"/>
      <path d="M35.29 41.19V32H67c.31 1.64.47 3.58.47 5.68 0 7.06-1.93 15.79-8.15 22.01-6.05 6.3-13.78 9.66-24.02 9.66C16.32 69.35.36 53.89.36 34.91.36 15.93 16.32.47 35.3.47c10.5 0 17.98 4.12 23.6 9.49l-6.64 6.64c-4.03-3.78-9.49-6.72-16.97-6.72-13.86 0-24.7 11.17-24.7 25.03 0 13.86 10.84 25.03 24.7 25.03 8.99 0 14.11-3.61 17.39-6.89 2.66-2.66 4.41-6.46 5.1-11.65l-22.49-.21z" fill="#4285F4"/>
    </svg>
  );
}

const publications = [
  {
    name: "Forbes",
    logo: (
      <span className="afl-logo-serif text-xl font-bold tracking-tight italic">
        Forbes
      </span>
    ),
  },
  {
    name: "Men's Health",
    logo: (
      <span className="afl-logo-helv text-lg font-black uppercase tracking-wide">
        Men's <span className="text-primary">Health</span>
      </span>
    ),
  },
  {
    name: "Women's Health",
    logo: (
      <span className="afl-logo-helv text-lg font-black uppercase tracking-wide">
        Women's <span className="text-primary">Health</span>
      </span>
    ),
  },
  {
    name: "Prevention",
    logo: (
      <span className="afl-logo-serif text-lg font-semibold tracking-wide">
        Prevention
      </span>
    ),
  },
  {
    name: "Shape",
    logo: (
      <span className="afl-logo-helv text-xl font-black uppercase tracking-[0.15em]">
        Shape
      </span>
    ),
  },
  {
    name: "Muscle & Fitness",
    logo: (
      <span className="afl-logo-impact text-lg font-black uppercase tracking-wide">
        Muscle <span className="text-primary">&</span> Fitness
      </span>
    ),
  },
  {
    name: "Runner's World",
    logo: (
      <span className="afl-logo-impact text-lg font-black uppercase tracking-wider">
        Runner's <span className="text-primary">World</span>
      </span>
    ),
  },
  {
    name: "The New England Journal of Medicine",
    logo: (
      <span className="afl-logo-serif text-base font-bold tracking-tight">
        <span className="text-xs font-normal uppercase tracking-widest block leading-none">The</span>
        New England Journal <span className="font-normal italic">of Medicine</span>
      </span>
    ),
  },
  {
    name: "Alternative Medicine",
    logo: (
      <span className="afl-logo-serif text-lg font-semibold tracking-wide">
        Alternative <span className="text-primary italic">Medicine</span>
      </span>
    ),
  },
  {
    name: "Living Health Magazine",
    logo: (
      <span className="afl-logo-helv text-lg font-bold uppercase tracking-wide">
        Living <span className="text-primary">Health</span>
      </span>
    ),
  },
  {
    name: "Biohack Yourself",
    logo: (
      <span className="afl-logo-helv text-lg font-black uppercase tracking-[0.12em]">
        Biohack <span className="text-primary">Yourself</span>
      </span>
    ),
  },
  {
    name: "Wellness Monthly",
    logo: (
      <span className="afl-logo-serif text-lg font-semibold tracking-wide">
        Wellness <span className="text-primary italic">Monthly</span>
      </span>
    ),
  },
  {
    name: "International Variety of Health & Fitness Magazine",
    logo: (
      <span className="afl-logo-helv text-base font-bold tracking-tight">
        <span className="text-xs font-normal uppercase tracking-widest block leading-none">International Variety of</span>
        Health <span className="text-primary">&</span> Fitness <span className="font-normal italic">Magazine</span>
      </span>
    ),
  },
  {
    name: "Fit Over 50",
    logo: (
      <span className="afl-logo-impact text-lg font-black uppercase tracking-wide">
        Fit Over <span className="text-primary">50</span>
      </span>
    ),
  },
  {
    name: "Women's Fitness",
    logo: (
      <span className="afl-logo-helv text-lg font-black uppercase tracking-wide">
        Women's <span className="text-primary">Fitness</span>
      </span>
    ),
  },
  {
    name: "Reader's Digest",
    logo: (
      <span className="afl-logo-serif text-lg font-bold tracking-tight">
        Reader's <span className="text-primary">Digest</span>
      </span>
    ),
  },
];

const items = [...publications, ...publications] as const;

export const FeaturedInCarousel = memo(function FeaturedInCarousel() {
  return (
    <section
      className="relative left-1/2 right-1/2 w-screen -translate-x-1/2 border-b border-border/50 overflow-hidden py-3 afl-cv-carousel"
    >
      <div className="flex items-center justify-center gap-2 mb-2">
        <span className="text-xs uppercase tracking-[0.2em] text-white font-bold">
          Peptides Seen In
        </span>
      </div>
      <div className="relative w-screen overflow-hidden">
        <div className="flex animate-scroll-x items-center gap-16 min-w-max gpu-accelerated">
          {items.map((pub, i) => (
            <div
              key={i}
              className="flex items-center text-foreground/70 hover:text-foreground transition-colors shrink-0 px-4"
            >
              {pub.logo}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

export default FeaturedInCarousel;
