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
  /** Payouts are stopped for now. */
  frozen: boolean;
};

/** Whether the balance could be loaded. "unavailable": the backend does not have the Balances API. */
export type BalancesLoadState = "idle" | "loading" | "ready" | "unavailable" | "error";
