import type { Listing } from "./Listing";

/** Active listings for the home page rows of one category, as the API returned them. */
export type HomeCollections = {
  newest: Listing[];
  lowestPrice: Listing[];
  /** Cities with the most matching listings first. */
  byCity: { city: string; listings: Listing[] }[];
};
