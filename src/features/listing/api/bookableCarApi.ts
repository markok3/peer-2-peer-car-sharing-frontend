"use server";

import type { BookableCar } from "@/features/booking";
import { toCarDetails } from "../models/toCarDetails";
import { getPublicListing } from "./listingApi";

/**
 * What checkout needs to know about a listed car (the same `BookableCar` the car page's booking box gets), or null
 * when the car is not listed. Public: no login needed to read it.
 */
export async function getBookableCar(listingId: string): Promise<BookableCar | null> {
  const result = await getPublicListing(listingId);
  return result.ok ? toCarDetails(result.data).booking : null;
}
