/**
 * What the booking box needs to know about a listed car. The listing feature builds it from the public listing
 * (backend module `listing`); Booking prices a trip the same way: daily price times the days from pick-up to return.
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
  /** Kilometres per day; null for unlimited. */
  dailyMileageLimit: number | null;
};
