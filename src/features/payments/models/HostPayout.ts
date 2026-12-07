import type { Money } from "./Money";

/** The host's earnings at a glance (planned `GET /v1/payments/host/earnings-summary`). */
export type EarningsSummary = {
  /** Trips finished less than three days ago (the dispute window). */
  pending: Money;
  /** Ready for the next payout. */
  available: Money;
  paidOutThisYear: Money;
};

export type HostPayoutStatus = "CREATED" | "SENT" | "PAID" | "FAILED";

/** Money sent to the host's bank account (planned `GET /v1/payments/host/payouts`). */
export type HostPayout = {
  id: string;
  amount: Money;
  status: HostPayoutStatus;
  sentAt: string | null;
  paidAt: string | null;
  bankLast4: string;
  tripCount: number;
};

export type HostPayoutsOverview = { earnings: EarningsSummary; payouts: HostPayout[] };

/** Whether a part of Payments could be loaded. "unavailable": the backend does not have the Payments API yet. */
export type PaymentsLoadState = "idle" | "loading" | "ready" | "unavailable" | "error";
