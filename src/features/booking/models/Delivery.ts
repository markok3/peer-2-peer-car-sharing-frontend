/**
 * Delivery v1: where the renter wants the car instead of the host's pick-up spot (backend `DeliveryRequestDto`).
 * Either `airport` (an IATA code the host hands over at), or `address` with the pin the renter confirmed on the map.
 */
export type DeliveryPlace =
  | { airport: string; address?: undefined; latitude?: undefined; longitude?: undefined }
  | { airport?: undefined; address: string; latitude: number; longitude: number };

/**
 * Backend `DeliveryQuoteResponse` (`GET /v1/car-calendars/{listingId}/delivery-quote`): whether the host delivers the
 * car there for these dates, and for how much. Never says where the car is.
 */
export type DeliveryQuote = {
  deliverable: boolean;
  /** Why not, for the renter; null when deliverable. */
  reason: string | null;
  /** Address only: whole kilometres from the car, rounded up. */
  distanceKm: number | null;
  /** Null when not deliverable. */
  feeAmount: number | null;
  currency: string | null;
  /** Address delivery is free for trips of this many days or more; null for never. */
  freeFromDays: number | null;
};

export type AirportHandover = "MEET_AT_ARRIVALS" | "AIRPORT_CAR_PARK";

export const airportHandoverLabels: Record<AirportHandover, string> = {
  MEET_AT_ARRIVALS: "Meet at arrivals",
  AIRPORT_CAR_PARK: "Airport car park",
};

/** Backend `DeliveryResponse`: where the host brings the car and collects it, as booked. */
export type BookingDelivery = {
  type: "ADDRESS" | "AIRPORT";
  /** AIRPORT only. */
  airportCode: string | null;
  /** The renter's address, or the airport's name. */
  address: string;
  latitude: number;
  longitude: number;
  /** ADDRESS only: whole kilometres from the car, rounded up. */
  distanceKm: number | null;
  /** Part of the total price, in the booking's currency. */
  feeAmount: number;
  /** AIRPORT only. */
  handover: AirportHandover | null;
  /** AIRPORT only: the host's instructions, once the trip is confirmed. */
  instructions: string | null;
};
