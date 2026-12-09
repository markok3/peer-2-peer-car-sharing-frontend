import type { PublicDelivery } from "./Delivery";
import type { CarPhoto, Money } from "./Listing";
import type { AdvanceNotice, BodyTypeCode, BookingMode, FeatureCode, FuelTypeCode, TransmissionCode } from "./ListingEnums";

/**
 * Backend `PublicListingResponse`: an active listing as anyone may see it (car page, search, home page rows). It has
 * no host id, plate, VIN, street address or listing steps; the host's own `Listing` has all of these as well.
 */
export type PublicListing = {
  id: string;
  car: { make: string; model: string; year: number; transmission: TransmissionCode } | null;
  specs: { bodyType: BodyTypeCode; fuelType: FuelTypeCode; seats: number; doors: number } | null;
  /**
   * Pick-up city and the car's approximate area: a point near the pick-up spot and a radius that contains it (the
   * street address and the exact spot are not public).
   */
  location: { latitude: number; longitude: number; city: string; radiusMeters: number } | null;
  dailyPrice: Money | null;
  availability: {
    advanceNotice: AdvanceNotice;
    minTripDays: number;
    maxTripDays: number;
    bookingMode: BookingMode;
  } | null;
  rentalTerms: {
    minAge: number;
    minLicenseYears: number;
    /** Kilometres per day; null for unlimited. */
    dailyMileageLimit: number | null;
    /** Extra mileage v1: what renters pay per km over the allowance; null with unlimited kilometres. */
    extraKmFee: Money | null;
    smokingAllowed: boolean;
    petsAllowed: boolean;
  } | null;
  /** How the host delivers the car: radius and fees to addresses, airport handovers. */
  delivery: PublicDelivery;
  /** Security deposit v1: what renters hold on their card for this car; null for none. */
  securityDeposit: Money | null;
  features: FeatureCode[];
  description: string | null;
  /** In display order, cover photo first. */
  photos: CarPhoto[];
  /** Only on the car page (`GET /v1/listings/{id}`): the host's first name and photo thumbnail; null in lists. */
  host?: PublicHost | null;
};

/** Backend `PublicHostResponse`: what anyone may see of a car's host. */
export type PublicHost = {
  firstName: string;
  /** Profile photo thumbnail; null when the host has none. */
  photoUrl: string | null;
};
