import type { CarSummary } from "./CarSummary";

/** "Toyota RAV4 2022": a car card's title and the label of its save button. */
export const carSummaryName = (car: Pick<CarSummary, "make" | "model" | "year">) =>
  `${car.make} ${car.model} ${car.year}`;
