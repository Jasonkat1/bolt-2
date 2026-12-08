import { LIBRARY_COMPOUNDS } from "./compounds";
import { LIBRARY_COMPARISONS } from "./comparisons";
import { LIBRARY_GUIDES } from "./guides";
import type { ResearchLibraryEntry } from "./types";
import { availableEditorial, mentionsUnavailableCompound } from "../contentAvailability";

export * from "./types";

const ALL_ENTRIES: ResearchLibraryEntry[] = [
  ...LIBRARY_COMPARISONS,
  ...LIBRARY_GUIDES,
  ...LIBRARY_COMPOUNDS,
];

// Duplicate slugs would create two pages competing for one canonical URL.
const seen = new Set<string>();
for (const entry of ALL_ENTRIES) {
  if (seen.has(entry.slug)) {
    throw new Error(`Duplicate research library slug: ${entry.slug}`);
  }
  seen.add(entry.slug);
}

/** Only published entries are ever rendered publicly or listed in the sitemap. */
export const RESEARCH_LIBRARY: ResearchLibraryEntry[] = availableEditorial(ALL_ENTRIES.filter(
  (e) => e.status === "published" && !mentionsUnavailableCompound(e.slug + " " + e.title)
));

export const RESEARCH_LIBRARY_MAP = new Map(RESEARCH_LIBRARY.map((e) => [e.slug, e]));

export function getLibraryEntry(slug: string): ResearchLibraryEntry | undefined {
  return RESEARCH_LIBRARY_MAP.get(slug);
}

/** Resolves related slugs, silently dropping anything unpublished or missing. */
export function resolveRelated(entry: ResearchLibraryEntry): ResearchLibraryEntry[] {
  const explicit = entry.relatedSlugs
    .map((slug) => RESEARCH_LIBRARY_MAP.get(slug))
    .filter((e): e is ResearchLibraryEntry => Boolean(e) && e!.slug !== entry.slug);
  if (explicit.length >= 3) return explicit.slice(0, 6);

  // Fill with same-category siblings so every page links onward.
  const fill = RESEARCH_LIBRARY.filter(
    (e) =>
      e.slug !== entry.slug &&
      !explicit.some((x) => x.slug === e.slug) &&
      (e.category === entry.category || e.contentType === "guide")
  ).slice(0, 6 - explicit.length);
  return [...explicit, ...fill];
}

/** Library slugs that have a matching active catalog product. */
export function libraryEntryForProduct(productSlug: string): ResearchLibraryEntry | undefined {
  const entry = RESEARCH_LIBRARY_MAP.get(productSlug);
  return entry && entry.contentType === "compound" ? entry : undefined;
}

export const LIBRARY_COUNTS = {
  compounds: RESEARCH_LIBRARY.filter((e) => e.contentType === "compound").length,
  comparisons: RESEARCH_LIBRARY.filter((e) => e.contentType === "comparison").length,
  guides: RESEARCH_LIBRARY.filter((e) => e.contentType === "guide").length,
};
