import type { DeliveryEstimate, PublicAirportDelivery } from "./Delivery";
import type { PublicListing } from "./PublicListing";

/**
 * Backend `ListingSearchResultResponse`: a search hit and how far it is from the searched point. The listing's
 * location is always the car's own area, also for a car that comes to the searched area from elsewhere.
 */
export type ListingSearchResult = {
  listing: PublicListing;
  /** From the searched point to the car's own area. */
  distanceKm: number;
  /** An airport in the searched area where the host hands this car over, with its fee; null when none. */
  airport: PublicAirportDelivery | null;
  /** The host delivers to the searched point, with an estimated fee; null when not. */
  delivery: DeliveryEstimate | null;
};
