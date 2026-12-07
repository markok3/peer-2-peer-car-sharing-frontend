/** An amount in a currency, as the API sends it, for example `{ amount: 125.5, currency: "EUR" }`. */
export type Money = { amount: number; currency: string };

/** The host's balance (`GET /v1/balances/me`). */
export type HostBalance = {
  /** From trips not released yet (released 3 days after each trip ends). */
  pending: Money;
  /** Released and not paid out yet. */
  available: Money;
  /** What the host owes after a refund of money already paid out; 0 normally. */
  owed: Money;
  /** Paid out to the host, ever. */
  paidOut: Money;
  /** Held back by renters' banks for disputed trips until they decide. */
  underDispute: Money;
  /** Payouts are stopped for now. */
  frozen: boolean;
  /** Why payouts are stopped, in words for the host; null when they are not. */
  frozenReason: string | null;
};

/** Why the host's payouts are paused, ready to show. */
export type PayoutPause = { reason: string; held: string | null };

/** Whether the balance could be loaded. "unavailable": the backend does not have the Balances API. */
export type BalancesLoadState = "idle" | "loading" | "ready" | "unavailable" | "error";
