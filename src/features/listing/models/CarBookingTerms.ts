/**
 * How a listed car can be booked, as the listing feature knows it from the public listing: the booking box and
 * checkout get it from the page. The booking feature has its own `BookableCar` of the same shape; neither feature
 * imports the other (TypeScript compares the shapes), like each backend module keeps its own view of a car.
 */
export type CarBookingTerms = {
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
  /** How the host delivers the car (radius and fees, airports). */
  delivery: CarDeliveryTerms;
};

/** How the host delivers a car. */
export type CarDeliveryTerms = {
  /** The middle of the car's approximate area (never its spot). */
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
