/**
 * Lightweight hub link list for bundles that must stay small (homepage,
 * footer). Kept in sync with CATEGORY_HUBS by scripts/validate-category-hubs.ts,
 * which fails the build if the two ever diverge.
 */
export interface CategoryHubLink {
  slug: string;
  label: string;
}

export const CATEGORY_HUB_LINKS: CategoryHubLink[] = [
  { slug: "metabolic", label: "Metabolic" },
  { slug: "recovery", label: "Recovery & repair" },
  { slug: "growth-hormone", label: "Growth hormone" },
  { slug: "longevity", label: "Longevity" },
  { slug: "immune", label: "Immune" },
  { slug: "cognitive", label: "Cognitive & neuropeptide" },
  { slug: "melanocortin", label: "Melanocortin" },
  { slug: "bioregulators", label: "Bioregulators" },
];
