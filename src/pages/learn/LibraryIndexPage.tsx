import { lazy, Suspense, useMemo, useState } from "react";
import { Link } from "@/lib/router-compat";
import { Header } from "@/components/Header";
import {
  RESEARCH_LIBRARY,
  LIBRARY_FILTERS,
  RESEARCH_USE_DISCLAIMER,
  type LibraryCategory,
} from "@/data/researchLibrary";

const Footer = lazy(() => import("@/components/Footer").then((m) => ({ default: m.Footer })));

const TYPE_LABEL: Record<string, string> = {
  compound: "Compound reference",
  comparison: "Comparison",
  guide: "Lab guide",
};

export default function LibraryIndexPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"All" | LibraryCategory>("All");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RESEARCH_LIBRARY.filter((entry) => {
      if (filter !== "All" && entry.category !== filter) return false;
      if (!q) return true;
      const haystack = [
        entry.title,
        entry.summary,
        entry.category,
        ...entry.synonyms,
        ...entry.facts.filter((f) => f.label === "CAS number").map((f) => f.value),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, filter]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-6xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-white mb-3">
            Amino Fuel Labs Research Library
          </p>
          <h1 className="font-display text-3xl md:text-5xl text-white mb-5">
            Peptide and Research Compound Reference Library
          </h1>
          <p className="text-base md:text-lg text-white max-w-3xl leading-relaxed">
            Explore concise reference pages covering compound identity, molecular
            characteristics, analytical testing, laboratory handling, storage considerations,
            and published research context. This library is designed for qualified laboratory
            and analytical research. It does not provide medical guidance or instructions of any kind.
          </p>
          <p className="mt-5 rounded-lg border border-border bg-card p-4 text-sm text-white max-w-3xl">
            {RESEARCH_USE_DISCLAIMER}
          </p>

          <div className="mt-10">
            <label htmlFor="library-search" className="block text-sm font-semibold mb-2">
              Search the research library
            </label>
            <input
              id="library-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search compounds, comparisons, and guides"
              className="w-full max-w-2xl rounded-lg border border-border bg-card px-4 py-3 text-white placeholder:text-white/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>

          <div
            role="group"
            aria-label="Filter references by category"
            className="mt-6 flex gap-2 overflow-x-auto pb-2 md:flex-wrap md:overflow-visible"
          >
            {LIBRARY_FILTERS.map((chip) => {
              const active = chip === filter;
              return (
                <button
                  key={chip}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(chip)}
                  className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    active
                      ? "border-primary bg-primary/20 text-white"
                      : "border-border bg-card text-white hover:bg-muted"
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>

          <p className="mt-6 text-sm text-white" aria-live="polite">
            {results.length} {results.length === 1 ? "reference" : "references"} shown
          </p>

          {results.length === 0 ? (
            <div className="mt-8 rounded-lg border border-border bg-card p-8 text-center">
              <h2 className="font-display text-xl text-white mb-2">No references match</h2>
              <p className="text-white">
                Try a different compound name, category, or keyword, or clear the filters to
                view the full library.
              </p>
            </div>
          ) : (
            <ul className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 list-none p-0">
              {results.map((entry) => (
                <li key={entry.slug}>
                  <article className="h-full rounded-xl border border-border bg-card p-5 flex flex-col">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-white">
                      {TYPE_LABEL[entry.contentType]} · {entry.category}
                    </p>
                    <h2 className="font-display text-lg text-white mt-2">
                      {entry.h1 ?? entry.title}
                    </h2>
                    <p className="mt-2 text-sm text-white flex-1">{entry.summary}</p>
                    <Link
                      to={`/learn/${entry.slug}`}
                      className="mt-4 inline-flex items-center font-semibold text-white underline underline-offset-4 hover:text-white/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                    >
                      Read reference: {entry.h1 ?? entry.title}
                    </Link>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}
