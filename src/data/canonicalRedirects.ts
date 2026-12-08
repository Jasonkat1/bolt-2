/**
 * Post-migration keyword-consolidation redirects — REVERSED 2026-09-21.
 *
 * These 301s were added after the TanStack migration and removed several
 * previously indexed article URLs (/learn/retatrutide, the Retatrutide
 * monograph and comparison posts). They are intentionally empty now so those
 * pages resolve at their original addresses again.
 */
export const CANONICAL_REDIRECTS: Record<string, string> = {};

/** True when the given absolute path permanently redirects elsewhere. */
export function isRedirectedPath(path: string): boolean {
  return path in CANONICAL_REDIRECTS;
}
