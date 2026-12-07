import type { Money } from "./Money";

/** What the renter would get back if they cancelled now (`GET /v1/payments/me/bookings/{id}/cancellation-refund`). */
export type CancellationRefund = {
  /** False while the card only holds the price (nothing charged yet): cancelling releases the hold. */
  charged: boolean;
  amount: Money;
  refund: Money;
  fullRefund: boolean;
};
