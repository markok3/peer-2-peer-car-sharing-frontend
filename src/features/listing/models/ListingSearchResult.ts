import type { PublicListing } from "./PublicListing";

/** Backend `ListingSearchResultResponse`: a search hit and how far it is from the searched point. */
export type ListingSearchResult = {
  listing: PublicListing;
  distanceKm: number;
};
