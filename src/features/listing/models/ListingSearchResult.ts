import type { Listing } from "./Listing";

/** Backend `ListingSearchResultResponse`: a search hit and how far it is from the searched point. */
export type ListingSearchResult = {
  listing: Listing;
  distanceKm: number;
};
