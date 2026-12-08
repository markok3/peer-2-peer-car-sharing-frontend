import type { ClaimEntry } from "./ClaimEntry";
import type { ClaimItem } from "./ClaimItem";
import type { ClaimPayment } from "./ClaimPayment";
import type { ClaimStatus } from "./ClaimStatus";

export type DecisionReason =
  | "DAMAGE_CONFIRMED"
  | "PRE_EXISTING_DAMAGE"
  | "NOT_ENOUGH_EVIDENCE"
  | "WEAR_AND_TEAR"
  | "ESTIMATE_TOO_HIGH"
  | "OTHER";

export const DECISION_REASON: Record<DecisionReason, string> = {
  DAMAGE_CONFIRMED: "The damage happened during the trip",
  PRE_EXISTING_DAMAGE: "The damage was there before the trip",
  NOT_ENOUGH_EVIDENCE: "Not enough evidence",
  WEAR_AND_TEAR: "Normal wear and tear",
  ESTIMATE_TOO_HIGH: "The estimate was too high",
  OTHER: "Other",
};

/** A damage claim as the host or the renter sees it (backend `DamageClaimResponse`). */
export type DamageClaim = {
  id: string;
  bookingId: string;
  listingId: string;
  carName: string | null;
  hostId: string;
  hostName: string;
  renterId: string;
  renterName: string;
  tripStartDate: string;
  tripEndDate: string;
  status: ClaimStatus;
  claimedAmount: number;
  currency: string;
  filedAt: string;
  answerDueAt: string;
  answer: { answer: "ACCEPTED" | "DISPUTED"; comment: string | null; answeredAt: string } | null;
  inReviewSince: string | null;
  decision: {
    outcome: "APPROVED" | "PARTLY_APPROVED" | "DENIED";
    approvedAmount: number;
    reason: DecisionReason;
    note: string;
    decidedAt: string;
  } | null;
  withdrawnAt: string | null;
  /** What the renter owes: the claim once accepted, the approved amount once decided; else null. */
  owedAmount: number | null;
  items: ClaimItem[];
  entries: ClaimEntry[];
  viewer: "HOST" | "RENTER";
  canAnswer: boolean;
  canComment: boolean;
  canWithdraw: boolean;
  /** How paying what is owed stands; null until there is something to pay. */
  payment: ClaimPayment | null;
};
