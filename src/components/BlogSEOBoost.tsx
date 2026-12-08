import { memo, useMemo } from "react";
import { Link } from "@/lib/router-compat";

/**
 * BlogSEOBoost
 * Adds keyword-rich People-Also-Ask Q&A blocks plus FAQPage +
 * MedicalWebPage JSON-LD for our four priority peptides:
 * Retatrutide, BPC-157, TB-500, Tirzepatide.
 *
 * The visible Q&A copy mirrors the schema 1:1 so Google sees a real,
 * crawlable, on-page answer for every long-tail question — the single
 * biggest signal we are missing today (positions 35–80, no FAQ rich
 * results, thin long-tail coverage).
 */

import { pickTargets } from "@/data/blogFaqTargets";

interface Props {
  postSlug: string;
  postTitle: string;
  postKeywords: string[];
}

export const BlogSEOBoost = memo(function BlogSEOBoost({
  postSlug,
  postTitle,
  postKeywords,
}: Props) {
  const targets = useMemo(
    () => pickTargets(postSlug, postKeywords, postTitle),
    [postSlug, postKeywords, postTitle]
  );

  if (targets.length === 0) return null;

  return (
    <section className="pb-16">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl">
          {targets.map(target => (
            <div key={target.key} className="mb-12">
              <h2 className="font-display text-2xl md:text-3xl mb-2 text-foreground">
                People also ask about {target.display}
              </h2>
              <p className="text-sm text-muted-foreground mb-6">
                Long-tail research questions answered, with direct links to{" "}
                <Link to={target.buyHref} className="text-primary hover:underline">
                  buy {target.display.toLowerCase()}
                </Link>{" "}
                and the full{" "}
                <Link to={target.productHref} className="text-primary hover:underline">
                  {target.display} product page
                </Link>
                .
              </p>

              <div className="space-y-4">
                {target.faqs.map((f, i) => (
                  <details
                    key={i}
                    className="group bg-card border border-border rounded-xl p-5 open:border-primary/40 transition-colors"
                    open={i === 0}
                  >
                    <summary className="cursor-pointer list-none font-semibold text-foreground flex items-start justify-between gap-4">
                      <span>{f.q}</span>
                      <span className="text-primary text-xl leading-none flex-shrink-0 group-open:rotate-45 transition-transform">
                        +
                      </span>
                    </summary>
                    <p className="mt-4 text-muted-foreground leading-relaxed">
                      {f.a}
                    </p>
                  </details>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                <span className="text-xs uppercase tracking-wide text-muted-foreground mr-2 self-center">
                  Popular {target.display} searches:
                </span>
                {target.longTail.map((l, i) => (
                  <Link
                    key={i}
                    to={l.href}
                    className="text-xs bg-muted hover:bg-primary/20 text-foreground px-3 py-1.5 rounded-full transition-colors"
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

export default BlogSEOBoost;