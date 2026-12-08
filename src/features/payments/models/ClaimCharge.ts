import type { Money } from "./Money";

/** What the renter owes for a damage claim and where paying it is (backend `ClaimChargeResponse`, claims v2). */
export type ClaimCharge = {
  claimId: string;
  bookingId: string;
  carName: string | null;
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
};
