"use server";

import type { CarBookingTerms } from "../models/CarBookingTerms";
import { toCarDetails } from "../models/toCarDetails";
import { getPublicListing } from "./listingApi";

/**
 * How a listed car can be booked (the same terms the car page's booking box gets), or null when the car is not
 * listed. Public: no login needed to read it. Checkout reads it.
 */
export async function getCarBookingTerms(listingId: string): Promise<CarBookingTerms | null> {
  const result = await getPublicListing(listingId);
  return result.ok ? toCarDetails(result.data).booking : null;
}
