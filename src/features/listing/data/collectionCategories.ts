import type { CollectionCategory } from "../models/CarCollection";
import type { ListingFilter } from "../models/ListingBrowseRequest";

export type CollectionCategoryOption = {
  value: CollectionCategory;
  /** Tab label. */
  label: string;
  /** Plural noun in row titles: "Newly added SUVs", "SUVs in Ohrid". */
  noun: string;
  /** What the category asks the listings API for. */
  filter: ListingFilter;
};

/** Home page category tabs, in display order. Each one is a filter the listings API supports. */
export const collectionCategories: CollectionCategoryOption[] = [
  { value: "all", label: "All", noun: "cars", filter: {} },
  { value: "suv", label: "SUVs", noun: "SUVs", filter: { bodyTypes: ["SUV"] } },
  {
    value: "electric",
    label: "Electric & hybrid",
    noun: "electric and hybrid cars",
    filter: { fuelTypes: ["ELECTRIC", "HYBRID", "PLUG_IN_HYBRID"] },
  },
  { value: "family", label: "Family", noun: "family cars with 7+ seats", filter: { minSeats: 7 } },
];

export function collectionCategory(value: CollectionCategory): CollectionCategoryOption {
  return collectionCategories.find((option) => option.value === value) ?? collectionCategories[0];
}
