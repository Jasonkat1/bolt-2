import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "@/lib/router-compat";
import { MicroscopeSearchIcon } from "@/components/icons/InlineIcons";
import { buildSearchIndex, searchEntries, type SearchEntry } from "@/lib/searchIndex";

interface GlobalSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function GlobalSearch({ open, onOpenChange }: GlobalSearchProps) {
  const navigate = useNavigate();
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    buildSearchIndex().then((idx) => {
      if (!cancelled) setEntries(idx);
    });
    const t = setTimeout(() => inputRef.current?.focus(), 50);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const results = useMemo(
    () => (entries ? searchEntries(entries, query) : []),
    [entries, query],
  );

  useEffect(() => setActive(0), [query]);

  const go = (entry: SearchEntry) => {
    onOpenChange(false);
    setQuery("");
    navigate(entry.path);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      go(results[active]);
    }
  };

  let lastGroup = "";

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40"
        aria-hidden="true"
        onClick={() => onOpenChange(false)}
      />
      <div
        className="absolute inset-x-0 top-full z-50 px-4 pb-4"
        role="dialog"
        aria-label="Site search"
      >
        <div className="mx-auto w-full max-w-xl animate-fade-in rounded-xl border border-border bg-background/95 backdrop-blur-lg shadow-2xl overflow-hidden">
          <div className="flex items-center gap-3 border-b border-border px-4 py-3">
            <MicroscopeSearchIcon className="w-5 h-5 text-neon-cyan shrink-0" aria-hidden="true" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Search products, guides, articles, pages…"
              aria-label="Search the site"
              className="w-full bg-transparent text-foreground placeholder:text-muted-foreground/70 outline-hidden text-base"
            />
          </div>

          <div className="max-h-[55vh] overflow-y-auto overscroll-contain">
            {query && results.length === 0 && (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                {entries ? `No matches for "${query}"` : "Loading…"}
              </p>
            )}
            {!query && (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                Type to search the whole site — peptides, lab reports, guides and articles.
              </p>
            )}
            <ul>
              {results.map((entry, i) => {
                const showGroup = entry.group !== lastGroup;
                lastGroup = entry.group;
                return (
                  <li key={`${entry.path}-${entry.title}`}>
                    {showGroup && (
                      <p className="px-4 pt-3 pb-1 text-[11px] uppercase tracking-wider text-muted-foreground/80">
                        {entry.group}
                      </p>
                    )}
                    <button
                      type="button"
                      onMouseEnter={() => setActive(i)}
                      onClick={() => go(entry)}
                      className={`w-full text-left px-4 py-2.5 transition-colors ${
                        i === active ? "bg-muted" : "hover:bg-muted/60"
                      }`}
                    >
                      <span className="block text-sm text-foreground">{entry.title}</span>
                      {entry.subtitle && (
                        <span className="block text-xs text-muted-foreground">{entry.subtitle}</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
