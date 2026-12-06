import type { CarSummary } from "./CarSummary";

/** Categories on the home page tabs. */
export type CollectionCategory = "all" | "airports" | "monthly" | "nearby" | "delivered" | "cities";

/** A titled row of cars on the home page, e.g. "SUVs in Ohrid". */
export type CarCollection = {
  id: string;
  title: string;
  categories: CollectionCategory[];
  /** "day" shows price per day and a 3-day total, "month" a monthly price. */
  priceUnit: "day" | "month";
  cars: CarSummary[];
};
