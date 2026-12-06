import type { CollectionCategory } from "../models/CarCollection";

/** Home page category tabs, in display order. */
export const collectionCategories: { value: CollectionCategory; label: string }[] = [
  { value: "all", label: "All" },
  { value: "airports", label: "Airports" },
  { value: "monthly", label: "Monthly" },
  { value: "nearby", label: "Nearby" },
  { value: "delivered", label: "Delivered" },
  { value: "cities", label: "Cities" },
];
