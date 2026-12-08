import type { Money } from "./HostBalance";

export type HostEarningStatus = "PENDING_TRIP" | "IN_DISPUTE_WINDOW" | "AVAILABLE" | "PAID_OUT" | "REVERSED";

/** The host's share of one trip (`GET /v1/balances/me/earnings`). */
export type HostEarning = {
  id: string;
  bookingId: string;
  listingId: string | null;
  carName: string | null;
  tripStart: string | null;
  tripEnd: string | null;
  /** What the renter paid. */
  gross: Money;
  /** The platform fee, `feePercent` of `gross`. */
  fee: Money;
  feePercent: number;
  /** What went back to the renter. */
  refunded: Money;
  /** What the host earns: gross minus the fee minus the host's part of refunds. */
  net: Money;
  status: HostEarningStatus;
  chargedAt: string;
  /** When it becomes available; set once the trip ended or was cancelled. */
  releaseOn: string | null;
  releasedAt: string | null;
  /** The renter's bank is disputing the trip's payment right now. */
  underDispute: boolean;
  /** A trip's share, or what a renter paid for a damage claim (claims v2: no fee). */
  /** `DEPOSIT`: what the renter's security deposit paid of a damage claim (security deposit v1). */
  kind: "TRIP" | "CLAIM" | "DEPOSIT";
  claimId: string | null;
};

/** An earning ready to show. */
export type HostEarningView = HostEarning & {
  car: string;
  dates: string;
  price: string;
  feeLabel: string;
  earned: string;
  refundedLabel: string | null;
  statusLabel: string;
};

export type HostBalanceTile = { label: string; value: string; hint: string };
