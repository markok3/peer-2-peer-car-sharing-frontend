import type { RatingSummary } from "./RatingSummary";

/** "4.8 · 23 reviews", "New · 2 reviews" or "No reviews yet" (a rating shows only from 3 reviews). */
export function ratingLabel(summary: RatingSummary | null | undefined) {
  if (!summary || summary.reviewCount === 0) return "No reviews yet";
  const count = summary.reviewCount === 1 ? "1 review" : `${summary.reviewCount} reviews`;
  return summary.rating === null ? `New · ${count}` : `${summary.rating.toFixed(1)} · ${count}`;
}
