import type { CarSummary } from "./CarSummary";

/** Categories on the home page tabs; each one filters the listings (see `data/collectionCategories`). */
export type CollectionCategory = "all" | "suv" | "electric" | "family";

/** A titled row of cars on the home page, e.g. "SUVs in Ohrid". */
export type CarCollection = {
  id: string;
  title: string;
  /** "day" shows price per day and a 3-day total, "month" a monthly price. */
  priceUnit: "day" | "month";
  cars: CarSummary[];
};
