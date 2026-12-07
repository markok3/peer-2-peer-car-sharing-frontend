import type { DeliveryPlace } from "./Delivery";

/**
 * Backend `CreateBookingRequest`. `startDate` is the pick-up day, `endDate` the return day (yyyy-MM-dd).
 * `paymentAuthorizationId` is the authorized hold on the renter's card for exactly this car and these dates
 * (features/payments, `usePayForTrip`).
 */
export type CreateBookingRequest = {
  listingId: string;
  startDate: string;
  endDate: string;
  paymentAuthorizationId: string;
  /** Delivery v1: where the host brings the car; the same place the payment was held for. Null for pick-up. */
  delivery?: DeliveryPlace | null;
};
