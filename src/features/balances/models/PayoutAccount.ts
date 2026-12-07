/** Which payout provider's onboarding the browser shows (from the backend; no keys in it). */
export type PayoutProvider = "fake" | "stripe";

export type PayoutAccountStatus = "NOT_STARTED" | "ONBOARDING" | "READY" | "RESTRICTED";

/** The host's payout account (`GET /v1/balances/me/payout-account`). Bank details stay with the provider. */
export type PayoutAccount = {
  status: PayoutAccountStatus;
  /** How many things the provider still needs from the host. */
  requirementsDue: number;
  readySince: string | null;
  provider: PayoutProvider;
};

/** A session for the provider's onboarding component, for one page load. Never stored. */
export type PayoutOnboardingSession = { provider: PayoutProvider; clientToken: string };
