import type { Money } from "./Listing";

/** How the host hands the car over at an airport. */
export type AirportHandover = "MEET_AT_ARRIVALS" | "AIRPORT_CAR_PARK";

export const airportHandoverLabels: Record<AirportHandover, string> = {
  MEET_AT_ARRIVALS: "Meet at arrivals",
  AIRPORT_CAR_PARK: "Airport car park",
};

/** Free delivery from this many trip days; Turo's steps. */
export const FREE_FROM_DAYS = [2, 3, 5, 7, 14] as const;

/** Backend `DeliveryOfferDto`: delivery to the renter's address within a radius of the car. */
export type DeliveryOffer = {
  /** 1 to 50 km from the car's pick-up spot, straight line. */
  radiusKm: number;
  /** 0 for free delivery. */
  baseFee: Money;
  /** Per started kilometre; null for none. */
  feePerKm: Money | null;
  /** Free for trips of this many days or more; null for never. */
  freeFromDays: number | null;
};

/**
 * Backend `PublicDeliveryEstimateResponse`: in a search hit, the host delivers to the searched point. A guide, not a
 * quote: checkout quotes the exact address (and waives the fee from `freeFromDays`).
 */
export type DeliveryEstimate = {
  /** Whole kilometres from the car's spot to the searched point, as the fee counts them. */
  distanceKm: number;
  fee: Money;
  freeFromDays: number | null;
};

/** Backend `AirportDeliveryResponse`: an airport handover as the host set it. */
export type AirportDelivery = {
  /** IATA code, for example SKP. */
  airport: string;
  name: string;
  city: string;
  fee: Money;
  handover: AirportHandover;
  /** Where to meet or where the car is parked and how to get the key; shown to renters once booked. */
  instructions: string | null;
};

/** Backend `DeliveryResponse`: how the host delivers the car (their own listing). */
export type ListingDelivery = {
  address: DeliveryOffer | null;
  airports: AirportDelivery[];
};

/** Backend `PublicAirportDeliveryResponse`: an airport handover as anyone may see it. */
export type PublicAirportDelivery = {
  airport: string;
  name: string;
  city: string;
  /** The terminal: where airport cars show on the map. */
  latitude: number;
  longitude: number;
  fee: Money;
  handover: AirportHandover;
};

/** Backend `PublicDeliveryResponse`: radius and fees, never the car's spot. */
export type PublicDelivery = {
  address: DeliveryOffer | null;
  airports: PublicAirportDelivery[];
};

/** Backend `AirportResponse`: an airport hosts may hand cars over at. */
export type Airport = {
  code: string;
  name: string;
  city: string;
  latitude: number;
  longitude: number;
};

/** Backend `ChangeDeliveryRequest`. */
export type ChangeDeliveryRequest = {
  address: DeliveryOffer | null;
  airports: { airport: string; fee: Money; handover: AirportHandover; instructions: string | null }[];
};

/** What the host's delivery settings page loads at once. */
export type DeliverySettingsData = {
  listingId: string;
  carName: string;
  currency: string;
  /** Address delivery needs the car's pick-up spot. */
  hasLocation: boolean;
  delivery: ListingDelivery;
  airports: Airport[];
};
