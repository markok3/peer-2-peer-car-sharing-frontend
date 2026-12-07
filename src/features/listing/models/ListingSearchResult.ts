import type { PublicAirportDelivery } from "./Delivery";
import type { PublicListing } from "./PublicListing";

/** Backend `ListingSearchResultResponse`: a search hit and how far it is from the searched point. */
export type ListingSearchResult = {
  listing: PublicListing;
  distanceKm: number;
  /**
   * An airport in the searched area where the host hands this car over, with its fee; null when none. When the car's
   * own area is outside the search, it shows at this airport.
   */
  airport: PublicAirportDelivery | null;
};
