/**
 * Article date formatting.
 *
 * Stored publication dates are calendar dates ("2026-09-13"), not instants.
 * `new Date("2026-09-13")` parses as UTC midnight, so formatting it in
 * America/New_York renders the *previous* day — the one-day gap between the
 * displayed date and the JSON-LD `datePublished`.
 *
 * Both the visible date and the schema date must come from this module so they
 * always describe the same calendar day. Site timezone policy: America/New_York.
 */

const SITE_TIME_ZONE = "America/New_York";
const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export interface PostDateFormat {
  /** Long month name ("September") instead of short ("Sep"). */
  long?: boolean;
  /** Include the year. Defaults to true. */
  year?: boolean;
}

/**
 * Formats a stored article date for display without shifting the calendar day.
 * Date-only values are rendered exactly as written; full timestamps are
 * rendered in the site timezone.
 */
export function formatPostDate(value: string, { long = false, year = true }: PostDateFormat = {}): string {
  const parts = DATE_ONLY.exec(value);
  if (parts) {
    const monthName = MONTHS_LONG[Number(parts[2]) - 1];
    if (monthName) {
      const month = long ? monthName : monthName.slice(0, 3);
      const day = Number(parts[3]);
      return year ? `${month} ${day}, ${parts[1]}` : `${month} ${day}`;
    }
  }

  return new Date(value).toLocaleDateString("en-US", {
    month: long ? "long" : "short",
    day: "numeric",
    ...(year ? { year: "numeric" as const } : {}),
    timeZone: SITE_TIME_ZONE,
  });
}

/** Sort key for a stored article date, stable regardless of viewer timezone. */
export function postDateSortKey(value: string): number {
  const parts = DATE_ONLY.exec(value);
  if (parts) return Date.UTC(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]));
  return new Date(value).getTime();
}

/**
 * The value published in JSON-LD (`datePublished` / `dateModified`).
 * Date-only values pass through unchanged so schema and display agree.
 */
export function schemaPostDate(value: string): string {
  return value;
}
