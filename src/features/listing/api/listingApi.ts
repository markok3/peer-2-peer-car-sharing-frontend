"use server";

import type { ApiResult } from "@/lib/api/apiResult";
import { queryString } from "@/lib/api/queryString";
import { callApi, callPublicApi } from "@/lib/api/serverApi";
import type { Airport, ChangeDeliveryRequest, DeliverySettingsData } from "../models/Delivery";
import type { HomeCollections } from "../models/HomeCollections";
import type { Listing, Money } from "../models/Listing";
import type { ListingBrowseRequest, ListingCitiesRequest, ListingFilter } from "../models/ListingBrowseRequest";
import type { ListingCity } from "../models/ListingCity";
import type { ListingSearchRequest } from "../models/ListingSearchRequest";
import type { ListingSearchResult } from "../models/ListingSearchResult";
import type { PublicListing } from "../models/PublicListing";
import type {
  DescribeCarRequest,
  ChangeMileageRequest,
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

/**
 * Takes the car off the platform. The backend refuses while the car is out on a trip (422) and cancels the car's
 * upcoming trips, everything back to the renters (car removal v1).
 */
export async function delistListing(listingId: string) {
  return callApi<Listing>(`/v1/listings/${listingId}/delisting`, { method: "POST" });
}

/** Delivery v1: to the renter's address within a radius, and airport handovers, with the host's fees. */
export async function changeDelivery(listingId: string, request: ChangeDeliveryRequest) {
  return callApi<Listing>(`/v1/listings/${listingId}/delivery`, { method: "PUT", body: request });
}

/** Security deposit v1: what renters hold on their card for this car (a whole amount); null asks for none. */
export async function changeSecurityDeposit(listingId: string, amount: Money | null) {
  return callApi<Listing>(`/v1/listings/${listingId}/security-deposit`, { method: "PUT", body: { amount } });
}

/** Extra mileage v1: the kilometres a day the car includes and the fee per extra km (null limit: unlimited). */
export async function changeMileage(listingId: string, request: ChangeMileageRequest) {
  return callApi<Listing>(`/v1/listings/${listingId}/mileage`, { method: "PUT", body: request });
}

/** The host's delivery settings page: the car and the airports to choose from, in one call from the browser. */
export async function getDeliverySettings(listingId: string): Promise<ApiResult<DeliverySettingsData>> {
  const [listing, airports] = await Promise.all([getMyListing(listingId), getAirports()]);
  if (!listing.ok) return listing;
  if (!airports.ok) return airports;
  const car = listing.data.car;
  return {
    ok: true,
    data: {
      listingId: listing.data.id,
      carName: car ? `${car.make} ${car.model} ${car.year}` : "Your car",
      currency: listing.data.dailyPrice?.currency ?? "EUR",
      hasLocation: listing.data.location !== null,
      delivery: listing.data.delivery,
      airports: airports.data,
    },
  };
}

export async function resumeListing(listingId: string) {
  return callApi<Listing>(`/v1/listings/${listingId}/resumption`, { method: "POST" });
}

// --- Public: anyone may browse and search active listings (no login) ---

/** An active listing as anyone may see it (`GET /v1/listings/{id}`): the car page. 404 when it is not listed. */
export async function getPublicListing(listingId: string) {
  return callPublicApi<PublicListing>(`/v1/listings/${encodeURIComponent(listingId)}`);
}

/** Active listings near a point (`GET /v1/listings/search`), nearest first. */
/** Airports hosts may hand cars over at. */
export async function getAirports() {
  return callPublicApi<Airport[]>("/v1/listings/airports");
}

export async function searchListings(request: ListingSearchRequest) {
  return callPublicApi<ListingSearchResult[]>(`/v1/listings/search${queryString(request)}`);
}

/** Active listings without a location (`GET /v1/listings/browse`), newest or cheapest first. */
export async function browseListings(request: ListingBrowseRequest = {}) {
  return callPublicApi<PublicListing[]>(`/v1/listings/browse${queryString(request)}`);
}

/** Cities with matching active listings (`GET /v1/listings/cities`), most listings first. */
export async function getListingCities(request: ListingCitiesRequest = {}) {
  return callPublicApi<ListingCity[]>(`/v1/listings/cities${queryString(request)}`);
}

const HOME_CITY_ROWS = 3;

/**
 * Everything the home page rows of one category need, in one server action (the browser runs server actions one at
 * a time, so the calls fan out here): newest, cheapest, and the newest in each of the top cities.
 */
export async function getHomeCollections(filter: ListingFilter): Promise<ApiResult<HomeCollections>> {
  const [newest, lowestPrice, cities] = await Promise.all([
    browseListings({ ...filter, sort: "NEWEST" }),
    browseListings({ ...filter, sort: "LOWEST_PRICE" }),
    getListingCities({ ...filter, limit: HOME_CITY_ROWS }),
  ]);
  if (!newest.ok) return newest;
  if (!lowestPrice.ok) return lowestPrice;
  if (!cities.ok) return cities;

  const byCity = await Promise.all(
    cities.data.map(async ({ city }) => ({ city, result: await browseListings({ ...filter, city }) })),
  );
  const failed = byCity.find(({ result }) => !result.ok);
  if (failed && !failed.result.ok) return failed.result;

  return {
    ok: true,
    data: {
      newest: newest.data,
      lowestPrice: lowestPrice.data,
      byCity: byCity.map(({ city, result }) => ({ city, listings: result.ok ? result.data : [] })),
    },
  };
}
