/** How the renter's payment of what they owe stands (backend `ClaimPaymentResponse`, claims v2). */
export type ClaimPayment = {
  status: "DUE" | "PAYING" | "ACTION_REQUIRED" | "PROCESSING" | "PAID";
  /** The whole claim the renter owes, deposit included. */
  amount: number;
  currency: string;
  /** Security deposit v1: what the renter's deposit paid of it. */
  fromDeposit: number;
  /** What is left to pay by card. */
  due: number;
  paidAt: string | null;
  /** Claims v3: when it becomes overdue (no new trips; the card is charged when the renter agreed at checkout). */
  payBy: string | null;
  overdue: boolean;
  /** The renter agreed at checkout that their card may be charged for it. */
  autoChargeAllowed: boolean;
  cardLast4: string | null;
  /** When the card is charged automatically next; null when it won't be. */
  nextAutomaticChargeAt: string | null;
  autoAttempts: number;
  /** Why the latest attempt failed, in the renter's words. */
  lastFailure: string | null;
  /** When our team was asked to act on the renter's account. */
  escalatedAt: string | null;
  /** When our protection fund paid the host; the renter still owes it until they pay. */
  coveredAt: string | null;
};
