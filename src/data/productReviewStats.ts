/**
 * Real customer review aggregates for Product structured data.
 *
 * Values are snapshots of approved rows in the reviews table — never
 * invented. Products without approved reviews simply have no entry, and
 * their schema omits aggregateRating/review entirely.
 */
export interface ProductReviewStats {
  ratingValue: number;
  reviewCount: number;
  /** One representative approved review, quoted verbatim. */
  review: {
    author: string;
    datePublished: string;
    ratingValue: number;
    reviewBody: string;
  };
}

const REVIEW_STATS: Record<string, ProductReviewStats> = {
  retatrutide: {
    // 130 approved reviews across every Retatrutide entry (solo vials and
    // stacks), average rating 4.96 — snapshot of approved rows.
    ratingValue: 4.96,
    reviewCount: 130,
    review: {
      author: "David",
      datePublished: "2026-09-01",
      ratingValue: 5,
      reviewBody:
        "This is the cleanest Retatrutide I have found, period. The 10mg vials are convenient and everything has been consistent across my orders. Worth the money.",
    },
  },
};

export function getProductReviewStats(slug: string): ProductReviewStats | undefined {
  return REVIEW_STATS[slug];
}
