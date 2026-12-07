import type { Listing } from "./Listing";

/** "Volkswagen Golf 2021", or "New car" before the car step is done. */
export const listingTitle = (listing: Listing) =>
  listing.car ? `${listing.car.make} ${listing.car.model} ${listing.car.year}` : "New car";
