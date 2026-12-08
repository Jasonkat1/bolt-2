/**
 * Verbatim snapshots of approved customer reviews, rendered server-side on
 * /buy/{slug} so the visible page matches the AggregateRating/Review emitted
 * in the Product JSON-LD.
 *
 * Every entry is copied exactly from an approved row in the reviews table.
 * Never add invented reviews here.
 */
export interface SnapshotReview {
  author: string;
  productName: string;
  rating: number;
  datePublished: string;
  body: string;
}

const REVIEW_SNAPSHOTS: Record<string, SnapshotReview[]> = {
  retatrutide: [
    {
      author: "David",
      productName: "Retatrutide",
      rating: 5,
      datePublished: "2026-09-01",
      body: "This is the cleanest Retatrutide I have found, period. The 10mg vials are convenient and everything has been consistent across my orders. Worth the money.",
    },
    {
      author: "Marcus",
      productName: "Retatrutide 10mg",
      rating: 5,
      datePublished: "2026-08-12",
      body: "Started at 1mg weekly and worked up slowly from there. Appetite noise basically disappeared by week two and my energy stayed steady, no afternoon crash. Mixed clean with 1mL bac water and dosing on the insulin syringe was simple to track.",
    },
    {
      author: "Priya",
      productName: "Retatrutide 30mg",
      rating: 5,
      datePublished: "2026-08-12",
      body: "Three months in now and holding at 4mg weekly, which is working amazing for me. Titrated up slow from 1mg and never felt rough doing it. The 30mg vial lasts a while and mixing has been consistent every time. Reordering is quick and it shows up fast.",
    },
    {
      author: "Talia",
      productName: "Retatrutide 10mg",
      rating: 5,
      datePublished: "2026-06-28",
      body: "On my third Retatrutide order and honestly it just works. Down 25lbs in 3 months, appetite is quiet, energy is steady. Order got stuck in a Memphis hub for two days and someone from their team emailed me the tracking update before I even thought to check. Little things like that keep me coming back.",
    },
    {
      author: "Dr. Marcus, DO",
      productName: "Retatrutide 10mg",
      rating: 5,
      datePublished: "2026-08-23",
      body: "I keep a close eye on what my patients ask about, so I tried this one myself first. Conservative start, clean tolerability, appetite suppression exactly where I expected it. Consistency has been solid across two orders.",
    },
  ],
};

export function getProductReviewSnapshots(slug: string): SnapshotReview[] {
  return REVIEW_SNAPSHOTS[slug] ?? [];
}
