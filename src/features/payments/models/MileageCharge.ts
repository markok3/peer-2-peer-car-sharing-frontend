import type { Money } from "./Money";

/**
 * Backend `MileageChargeResponse` (extra mileage v1): what a trip's kilometres over the allowance cost, how it was
 * paid, and the renter's dispute. The renter and the host of the trip both read it.
 */
export type MileageCharge = {
  bookingId: string;
  renterId: string;
  hostId: string;
  carName: string | null;
  status: "DUE" | "PAYING" | "ACTION_REQUIRED" | "PROCESSING" | "PAID" | "WAIVED";
  pickUpOdometerKm: number;
  returnOdometerKm: number;
  drivenKm: number;
  includedKm: number;
  extraKm: number;
  feePerKm: Money;
  /** Extra km × fee: what the trip's readings came to. */
  amount: Money;
  /** What the renter owes: the amount, or what our team decided after a dispute. */
  owed: Money;
  /** What is still to pay (0 once paid or waived). */
  due: Money;
  paid: Money;
  cardBrand: string | null;
  cardLast4: string | null;
  /** Why the last attempt failed, in the bank's words. */
  lastFailure: string | null;
  openedAt: string;
  paidAt: string | null;
  /** Charged to the card the renter booked with, as they agreed at checkout. */
  automatic: boolean;
  /** Only right after paying, when the bank asks for 3-D Secure. */
  clientToken: string | null;
  /** The renter may still dispute it (until `disputeUntil`, once only). */
  disputable: boolean;
  disputeUntil: string;
  dispute: MileageDispute | null;
  refund: MileageRefund | null;
};

export type MileageDispute = {
  status: "OPEN" | "UPHELD" | "REDUCED" | "CANCELLED";
  reason: string;
  disputedAt: string;
  /** Our team's note to both sides, once decided. */
  note: string | null;
  decidedAt: string | null;
};

export type MileageRefund = {
  amount: Money;
  status: "PENDING" | "SUCCEEDED" | "FAILED";
  refundedAt: string | null;
};
