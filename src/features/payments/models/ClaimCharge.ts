import type { Money } from "./Money";

/** What the renter owes for a damage claim and where paying it is (backend `ClaimChargeResponse`, claims v2). */
export type ClaimCharge = {
  claimId: string;
  bookingId: string;
  carName: string | null;
  /** The whole claim, deposit included. */
  amount: Money;
  status: "DUE" | "PAYING" | "ACTION_REQUIRED" | "PROCESSING" | "PAID";
  cardBrand: string | null;
  cardLast4: string | null;
  /** Why the last attempt failed, in the bank's words. */
  lastFailure: string | null;
  dueSince: string;
  paidAt: string | null;
  /** Only right after paying, when the bank asks for 3-D Secure. */
  clientToken: string | null;
  /** Claims v3: when it becomes overdue (no new trips; the card is charged when the renter agreed at checkout). */
  payBy: string;
  overdue: boolean;
  /** The renter agreed at checkout that their card may be charged for it. */
  autoChargeAllowed: boolean;
  /** When the card is charged automatically next; null when it won't be. */
  nextAutomaticChargeAt: string | null;
  autoAttempts: number;
  escalatedAt: string | null;
  /** When our protection fund paid the host; the renter still owes it until they pay. */
  coveredAt: string | null;
  /** Security deposit v1: what the renter's deposit paid of the claim. */
  fromDeposit: Money;
  /** What is left to pay by card (the claim minus the deposit). */
  due: Money;
};
