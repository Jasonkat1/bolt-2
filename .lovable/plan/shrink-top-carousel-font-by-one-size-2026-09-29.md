# Shrink top carousel font by one size

## What
The announcement banner at the very top of the page currently uses the `text-sm` font size (with bold, wide letter spacing, all capitals). Change it to `text-xs` — one standard step smaller.

## Where
- `src/components/DailyDealBanner.tsx`, line ~79: `text-sm` → `text-xs` in the scrolling text's className.

## What stays the same
- Wording, capitals, bold weight, letter spacing, scroll speed (220s), colors, CTA removal — untouched.

## Verification
- Preview check (desktop + phone width) that the banner renders smaller and still scrolls normally.
- Build passes.
- Preview only — publish remains pending owner approval, grouped with the other pending changes.
