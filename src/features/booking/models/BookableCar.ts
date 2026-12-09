/**
 * What the booking box needs to know about a listed car. The page hands it in: it comes from the listing feature's
 * `CarBookingTerms` (same shape, neither feature imports the other). Booking prices a trip the same way: daily price
 * times the days from pick-up to return.
 */
export type BookableCar = {
  listingId: string;
  /** "Toyota RAV4 2022" */
  carName: string;
  thumbnailUrl: string | null;
  /** Booked at once, or a request the host answers within 24 hours. */
  bookingMode: "INSTANT" | "REQUEST";
  dailyPrice: { amount: number; currency: string };
  minTripDays: number;
  maxTripDays: number;
  /** How much notice the host needs before a trip starts, in hours, and as the host chose it ("1 day"). */
  advanceNoticeHours: number;
  advanceNoticeLabel: string;
  city: string;
  /** Security deposit v1: held on the renter's card from pick-up until 24 hours after the return; null for none. */
  securityDeposit: { amount: number; currency: string } | null;
  /** Kilometres per day; null for unlimited. */
  dailyMileageLimit: number | null;
  /** Extra mileage v1: charged per km over the allowance after the trip; null with unlimited kilometres. */
  extraKmFee: { amount: number; currency: string } | null;
  /** Delivery v1: how the host delivers the car (radius and fees, airports). */
  delivery: CarDelivery;
};

/** How the host delivers a car; the renter's own fee comes from Booking's delivery quote. */
export type CarDelivery = {
  /** The middle of the car's approximate area (never its spot): suggestions and the map start here. */
  near: { latitude: number; longitude: number } | null;
  /** Delivery to an address within `radiusKm` of the car; null when the host doesn't deliver to addresses. */
  address: {
    radiusKm: number;
    baseFee: { amount: number; currency: string };
    feePerKm: { amount: number; currency: string } | null;
    freeFromDays: number | null;
  } | null;
  /** Airports the host hands the car over at, each with its fee. */
  airports: {
    code: string;
    name: string;
    fee: { amount: number; currency: string };
    handover: "MEET_AT_ARRIVALS" | "AIRPORT_CAR_PARK";
  }[];
};
