import type { BookingDelivery } from "./Delivery";

/**
 * Backend `CancellationReason`: why a confirmed booking was cancelled (the host always says why). `SAFETY_CONCERN`,
 * `LISTING_REMOVED` and `ACCOUNT_RESTRICTED` are given only by our support team (support v6). `CAR_DELISTED` is set by
 * the backend when the host delisted the car (car removal v1); nobody picks it.
 */
export type CancellationReason =
  | "CAR_UNAVAILABLE"
  | "CAR_NEEDS_REPAIR"
  | "PERSONAL_REASONS"
  | "PLANS_CHANGED"
  | "OTHER"
  | "SAFETY_CONCERN"
  | "LISTING_REMOVED"
  | "ACCOUNT_RESTRICTED"
  | "CAR_DELISTED";

export type BookingStatus =
  | "REQUESTED"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "DECLINED"
  | "EXPIRED"
  | "CANCELLED";

/**
 * Backend `EarlyReturnStatus`: only `REQUESTED` is open. `ACCEPTED` waits for the car on the agreed day; it ends as
 * `RETURNED` (trip ended that day, refund sent) or `MISSED` (the day passed, no refund, booked return day stands).
 */
export type EarlyReturnStatus = "REQUESTED" | "ACCEPTED" | "DECLINED" | "WITHDRAWN" | "LAPSED" | "RETURNED" | "MISSED";

/** Backend `EarlyReturnResponse`: the renter's latest request to return the car early, and the host's answer. */
export type EarlyReturn = {
  status: EarlyReturnStatus;
  /** The day the renter asked to return (the day the car is due once accepted), yyyy-MM-dd. */
  returnDate: string;
  /** The return day the renter booked, yyyy-MM-dd. */
  bookedReturnDate: string;
  /** Charged days the renter won't use: the full days after `returnDate` (which counts as used). */
  unusedDays: number;
  /** What one booked day cost (total ÷ booked days); the refund cap is this × `unusedDays`. */
  refundPerDay: number;
  requestedAt: string;
  renterMessage: string | null;
  answeredAt: string | null;
  hostMessage: string | null;
  /** Accepted, returned or missed: what the host gives back (0 for nothing); paid only once `RETURNED`. */
  refundAmount: number | null;
  /** Open only: the most the host may give back (`refundPerDay` × `unusedDays`). */
  maxRefundAmount: number | null;
};

/**
 * Backend `MileageResponse` (extra mileage v1): the kilometres the booking includes, and once the trip ended the
 * odometer readings and the kilometres over the allowance. The charge itself is Payments' (the trip's mileage card).
 */
export type TripMileage = {
  dailyLimitKm: number;
  /** The whole trip's allowance: km a day × the trip's days. */
  includedKm: number;
  extraKmFeeAmount: number;
  /** Only once the trip ended with both odometer readings. */
  pickUpOdometerKm: number | null;
  returnOdometerKm: number | null;
  drivenKm: number | null;
  extraKm: number | null;
  extraChargeAmount: number | null;
};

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
  /** Return day, yyyy-MM-dd (earlier than booked once the host accepted an early return). */
  endDate: string;
  /** Days from the pick-up day to the return day (fewer than were paid for after an early return). */
  days: number;
  /** What the renter pays: the trip plus delivery. */
  totalPriceAmount: number;
  /** The days alone (daily price × days), without delivery. */
  tripPriceAmount: number;
  totalPriceCurrency: string;
  dailyPriceAmount: number | null;
  /** Security deposit v1: what the car asked the renter to hold on their card when booked; null for none. */
  securityDepositAmount: number | null;
  status: BookingStatus;
  bookingMode: "INSTANT" | "REQUEST" | null;
  placedAt: string | null;
  /** Requests only: when the request expires unless the host answers (ISO instant). */
  responseDeadline: string | null;
  /** `ACCOUNT_RESTRICTED`: our team ended the request because the renter's or the host's account was terminated. */
  declineReason: "DECLINED_BY_HOST" | "DATES_TAKEN" | "ACCOUNT_RESTRICTED" | null;
  declineMessage: string | null;
  carName: string | null;
  thumbnailUrl: string | null;
  city: string | null;
  /** Only once the trip is confirmed. */
  pickupAddress: string | null;
  /**
   * The host's pin at the pick-up (and return) spot and how to find the car there; only once the trip is confirmed,
   * and null on trips booked before the pin was kept.
   */
  pickupSpot: { latitude: number; longitude: number; instructions: string | null } | null;
  /** Delivery v1: the host brings the car to an address or an airport (and collects it there); null for pick-up. */
  delivery: BookingDelivery | null;
  renterFirstName: string | null;
  /** Cancelled bookings only: who cancelled, when (ISO instant), why and their message to the other side. */
  cancelledBy: "RENTER" | "HOST" | "SUPPORT" | null;
  cancelledAt: string | null;
  cancelReason: CancellationReason | null;
  cancelMessage: string | null;
  /** Hosts only: another open request for this car asks for some of the same days. */
  overlapsPendingRequest: boolean;
  /** The host's first name and profile photo thumbnail; null until the backend knows the host's profile. */
  hostFirstName: string | null;
  hostPhotoUrl: string | null;
  /** The renter's latest request to return early; null if they never asked. */
  earlyReturn: EarlyReturn | null;
  /** Extra mileage v1: the trip's kilometre allowance; null for unlimited kilometres (and older bookings). */
  mileage: TripMileage | null;
};
