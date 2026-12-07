import type { Money } from "@/features/balances";

/**
 * Backend `EarningsHistoryResponse` (`GET /v1/balances/me/earnings-history?months=`, module `balances`): what the host
 * earned (their share after the platform fee and refunds), by the month of each trip's pick-up day and by car.
 */
export type EarningsHistory = {
  currency: string;
  /** One per calendar month, oldest first; the current one to date. */
  months: { month: string; earned: Money; trips: number }[];
  /** Cars that earned in the window, highest first. */
  cars: { listingId: string; carName: string | null; earned: Money; trips: number }[];
  thisMonth: Money;
  lastMonth: Money;
};
