import type { PublicListing } from "./PublicListing";

/** Active listings for the home page rows of one category, as the API returned them. */
export type HomeCollections = {
  newest: PublicListing[];
  lowestPrice: PublicListing[];
  /** Cities with the most matching listings first. */
  byCity: { city: string; listings: PublicListing[] }[];
};
