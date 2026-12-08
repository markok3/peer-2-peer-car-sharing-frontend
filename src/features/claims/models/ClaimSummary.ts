import type { ClaimPayment } from "./ClaimPayment";
import type { ClaimStatus } from "./ClaimStatus";

/** A claim as lists show it (backend `ClaimSummaryResponse`). */
export type ClaimSummary = {
  id: string;
  bookingId: string;
  listingId: string;
  carName: string | null;
  hostId: string;
  hostName: string;
  renterId: string;
  renterName: string;
  tripEndDate: string;
  status: ClaimStatus;
  claimedAmount: number;
  owedAmount: number | null;
  currency: string;
  itemCount: number;
  filedAt: string;
  answerDueAt: string;
  lastActivityAt: string;
  payment: ClaimPayment | null;
};
