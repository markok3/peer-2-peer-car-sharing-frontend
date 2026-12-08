import type { Money } from "./Money";

/** Backend `TripAuthorizationRequest`: no amount, the backend asks Booking for the price. */
export type TripAuthorizationRequest = {
  listingId: string;
  /** Pick-up day and return day, yyyy-MM-dd. */
  startDate: string;
  endDate: string;
  paymentMethodId: string;
  /**
   * Backend `DeliveryPlaceDto`: where the host brings the car (an airport code, or an address with its pin); the
   * backend adds the host's delivery fee to the price. Null for pick-up at the car.
   */
  delivery?: { airport?: string; address?: string; latitude?: number; longitude?: number } | null;
  /**
   * Claims v3: the renter agrees that this card may be charged for a damage claim they accept or our team decides,
   * if they leave it unpaid. Required by the backend: booking is agreeing (the sentence under the Book button).
   */
  claimChargesConsent: true;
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
