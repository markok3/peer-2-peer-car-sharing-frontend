"use server";

import { callApi } from "@/lib/api/serverApi";
import type { Listing } from "../models/Listing";
import type {
  DescribeCarRequest,
  DescribeVehicleRequest,
  SetAvailabilityRequest,
  SetGoalsRequest,
  SetMonthlyTripsRequest,
} from "../models/ListingRequests";

/** The logged-in host's listings (`/v1/listings`), backend module `listing`. */

export async function startListing() {
  return callApi<Listing>("/v1/listings/drafts", { method: "POST" });
}

export async function getMyListings() {
  return callApi<Listing[]>("/v1/listings/mine");
}

export async function getMyListing(listingId: string) {
  return callApi<Listing>(`/v1/listings/mine/${listingId}`);
}

export async function describeCar(listingId: string, request: DescribeCarRequest) {
  return callApi<Listing>(`/v1/listings/${listingId}/car`, { method: "PUT", body: request });
}

export async function setGoals(listingId: string, request: SetGoalsRequest) {
  return callApi<Listing>(`/v1/listings/${listingId}/goals`, { method: "PUT", body: request });
}

export async function setMonthlyTrips(listingId: string, request: SetMonthlyTripsRequest) {
  return callApi<Listing>(`/v1/listings/${listingId}/monthly-trips`, { method: "PUT", body: request });
}

export async function setAvailability(listingId: string, request: SetAvailabilityRequest) {
  return callApi<Listing>(`/v1/listings/${listingId}/availability`, { method: "PUT", body: request });
}

export async function describeVehicle(listingId: string, request: DescribeVehicleRequest) {
  return callApi<Listing>(`/v1/listings/${listingId}/vehicle-details`, { method: "PUT", body: request });
}

export async function arrangePhotos(listingId: string, photoIds: string[]) {
  return callApi<Listing>(`/v1/listings/${listingId}/photos`, { method: "PUT", body: { photoIds } });
}

export async function acknowledgeSafetyStandards(listingId: string, version: string) {
  return callApi<Listing>(`/v1/listings/${listingId}/safety-standards-acknowledgement`, {
    method: "POST",
    body: { version },
  });
}

/** "Submit your listing": live at once, or as soon as the host account is activated. Also relists. */
export async function publishListing(listingId: string) {
  return callApi<Listing>(`/v1/listings/${listingId}/publication`, { method: "POST" });
}

export async function pauseListing(listingId: string) {
  return callApi<Listing>(`/v1/listings/${listingId}/pause`, { method: "POST" });
}

export async function resumeListing(listingId: string) {
  return callApi<Listing>(`/v1/listings/${listingId}/resumption`, { method: "POST" });
}
