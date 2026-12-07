import type { Money } from "./HostBalance";

/** REQUESTED: on its way. FAILED: the provider refused it; it is retried daily, up to 5 tries. OFFSET: it paid back what the host owed. */
export type PayoutStatus = "REQUESTED" | "SENT" | "FAILED" | "OFFSET";

/** One trip's earning sent to the host's payout account (`GET /v1/balances/me/payouts`). */
export type Payout = {
  id: string;
  bookingId: string;
  carName: string | null;
  tripStart: string | null;
  tripEnd: string | null;
  amount: Money;
  status: PayoutStatus;
  requestedAt: string;
  sentAt: string | null;
};

export type PayoutView = Payout & { car: string; dates: string; total: string; date: string; statusLabel: string };
