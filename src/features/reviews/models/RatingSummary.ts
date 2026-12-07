import type { CategoryAverage } from "./CategoryAverage";

/** A car's or host's rating (backend `RatingSummaryResponse`): `rating` is null below 3 reviews ("New"). */
export type RatingSummary = {
  reviewCount: number;
  rating: number | null;
  categories: CategoryAverage[];
};
