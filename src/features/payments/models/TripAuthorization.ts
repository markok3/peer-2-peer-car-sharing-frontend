import type { Money } from "./Money";

/** Backend `TripAuthorizationRequest`: no amount, the backend asks Booking for the price. */
export type TripAuthorizationRequest = {
  listingId: string;
  /** Pick-up day and return day, yyyy-MM-dd. */
  startDate: string;
  endDate: string;
  paymentMethodId: string;
};

export type TripAuthorizationStatus = "PENDING" | "ACTION_REQUIRED" | "AUTHORIZED" | "CAPTURED" | "VOIDED" | "FAILED";

/**
 * The hold on the renter's card for a trip (`POST /v1/payments/me/trip-authorizations`). Book with
 * `authorizationId` once it is `AUTHORIZED`. The token is opaque: only `provider/` uses it, for 3-D Secure.
 */
export type TripAuthorization = {
  authorizationId: string;
  status: TripAuthorizationStatus;
  clientToken: string | null;
  amount: Money;
  failureReason: string | null;
};
