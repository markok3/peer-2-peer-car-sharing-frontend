import type { Money } from "./Money";

export type SecurityDepositStatus =
  | "AWAITING_HOLD"
  | "ACTION_REQUIRED"
  | "HELD"
  | "CAPTURING"
  | "CHARGED"
  | "APPLIED"
  | "RELEASED"
  | "LAPSED"
  | "CANCELLED";

/**
 * A trip's security deposit (backend `SecurityDepositResponse`, security deposit v1): a hold on the renter's card from
 * the pick-up day, released 24 hours after the return unless the host files a damage claim, which it then pays first.
 */
export type SecurityDeposit = {
  bookingId: string;
  status: SecurityDepositStatus;
  amount: Money;
  cardBrand: string | null;
  cardLast4: string | null;
  /** From when the renter can put the hold on their card. */
  holdFrom: string;
  heldAt: string | null;
  /** When the bank lets the hold go unless it is renewed. */
  holdExpiresAt: string | null;
  /** The hold runs out before the deposit is released and the renter has to renew it. */
  renewalNeeded: boolean;
  lastFailure: string | null;
  /** When it is released unless the host files a damage claim (set once the trip ended). */
  releaseAt: string | null;
  closedAt: string | null;
  /** The damage claim it is kept for. */
  claimId: string | null;
  /** Taken from the card for the claim. */
  captured: Money;
  /** Of that, what paid the claim. */
  applied: Money;
  /** Of that, what went back to the card. */
  refunded: Money;
  refundStatus: "PENDING" | "SUCCEEDED" | "FAILED" | null;
  /** Only right after holding, when the bank asks for 3-D Secure. */
  clientToken: string | null;
};
