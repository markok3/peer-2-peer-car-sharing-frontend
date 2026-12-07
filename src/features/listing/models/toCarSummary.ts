import type { CarSummary } from "./CarSummary";
import type { FuelType } from "./FuelType";
import type { BodyTypeCode, FuelTypeCode } from "./ListingEnums";
import type { PublicListing } from "./PublicListing";
import type { Transmission } from "./Transmission";
import type { VehicleType } from "./VehicleType";

const vehicleTypes: Record<BodyTypeCode, VehicleType> = {
  SEDAN: "car",
  HATCHBACK: "car",
  ESTATE: "car",
  COUPE: "car",
  SUV: "suv",
  CONVERTIBLE: "convertible",
  MINIVAN: "minivan",
  VAN: "van",
  PICKUP: "truck",
};

// The card filters know four fuels: plug-in hybrids count as hybrids, LPG cars (petrol bi-fuel) as petrol.
const fuels: Record<FuelTypeCode, FuelType> = {
  PETROL: "petrol",
  DIESEL: "diesel",
  HYBRID: "hybrid",
  PLUG_IN_HYBRID: "hybrid",
  ELECTRIC: "electric",
  LPG: "petrol",
};

/** Photo URLs in display order: processed Media photos (640 px variant, enough for a card), else plain links (demo data). */
function photoUrls(listing: PublicListing): string[] {
  const processed = listing.photos
    .map((photo) => photo.smallUrl ?? photo.mediumUrl)
    .filter((url): url is string => !!url);
  return processed.length > 0 ? processed : listing.photoUrls;
}

/**
 * A listing from the API as a car card. The backend has no reviews, trips, delivery or instant booking yet, so
 * those are empty. `distanceKm` comes from a search result; 0 when the listing was not found by location.
 */
export function toCarSummary(listing: PublicListing, distanceKm = 0): CarSummary {
  const transmission = (listing.car?.transmission ?? "AUTOMATIC").toLowerCase() as Transmission;
  return {
    id: listing.id,
    make: listing.car?.make ?? "",
    model: listing.car?.model ?? "",
    year: listing.car?.year ?? 0,
    photos: photoUrls(listing),
    rating: null,
    trips: 0,
    pricePerDay: listing.dailyPrice?.amount ?? 0,
    currency: listing.dailyPrice?.currency ?? "EUR",
    city: listing.location?.city ?? "",
    distanceKm,
    latitude: listing.location?.latitude ?? 0,
    longitude: listing.location?.longitude ?? 0,
    vehicleType: listing.specs ? vehicleTypes[listing.specs.bodyType] : "car",
    seats: listing.specs?.seats ?? 0,
    fuel: listing.specs ? fuels[listing.specs.fuelType] : "petrol",
    transmission,
    allStarHost: false,
    deliveryAvailable: false,
    instantBook: false,
    // Centre of the old placeholder map; real maps use latitude and longitude.
    mapPosition: { x: 50, y: 50 },
  };
}
