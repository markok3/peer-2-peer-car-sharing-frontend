/** Backend `CancellationReason`: why a confirmed booking was cancelled (the host always says why). */
export type CancellationReason = "CAR_UNAVAILABLE" | "CAR_NEEDS_REPAIR" | "PERSONAL_REASONS" | "PLANS_CHANGED" | "OTHER";

export type BookingStatus =
  | "REQUESTED"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "DECLINED"
  | "EXPIRED"
  | "CANCELLED";

/**
 * Backend `BookingResponse`: a booking as its renter and host see it. The car fields are the car as it was when the
 * renter booked; they are null on bookings made before trips had them.
 */
export type Booking = {
  id: string;
  listingId: string;
  renterId: string;
  hostId: string;
  /** Pick-up day, yyyy-MM-dd. */
  startDate: string;
  /** Return day, yyyy-MM-dd. */
  endDate: string;
  /** Days charged: from the pick-up day to the return day. */
  days: number;
  totalPriceAmount: number;
  totalPriceCurrency: string;
  dailyPriceAmount: number | null;
  status: BookingStatus;
  bookingMode: "INSTANT" | "REQUEST" | null;
  placedAt: string | null;
  /** Requests only: when the request expires unless the host answers (ISO instant). */
  responseDeadline: string | null;
  declineReason: "DECLINED_BY_HOST" | "DATES_TAKEN" | null;
  declineMessage: string | null;
  carName: string | null;
  thumbnailUrl: string | null;
  city: string | null;
  /** Only once the trip is confirmed. */
  pickupAddress: string | null;
  renterFirstName: string | null;
  /** Cancelled bookings only: who cancelled, when (ISO instant), why and their message to the other side. */
  cancelledBy: "RENTER" | "HOST" | null;
  cancelledAt: string | null;
  cancelReason: CancellationReason | null;
  cancelMessage: string | null;
  /** Hosts only: another open request for this car asks for some of the same days. */
  overlapsPendingRequest: boolean;
  /** The host's first name and profile photo thumbnail; null until the backend knows the host's profile. */
  hostFirstName: string | null;
  hostPhotoUrl: string | null;
};
