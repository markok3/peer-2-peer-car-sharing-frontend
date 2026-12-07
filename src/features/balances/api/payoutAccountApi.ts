"use server";

import { callApi } from "@/lib/api/serverApi";
import type { PayoutAccount, PayoutOnboardingSession } from "../models/PayoutAccount";

// The host's payout account (backend module `balances`, payments plan v3 section 4.5). The host's bank and identity
// details go to the provider's onboarding component, never through these calls.

export async function getPayoutAccount() {
  return callApi<PayoutAccount>("/v1/balances/me/payout-account");
}

/** Opens the account at the provider; again returns the same account. */
export async function openPayoutAccount() {
  return callApi<PayoutAccount>("/v1/balances/me/payout-account", { method: "PUT" });
}

/** A short-lived session for the provider's onboarding component. Never stored or logged. */
export async function startPayoutOnboarding() {
  return callApi<PayoutOnboardingSession>("/v1/balances/me/payout-account/onboarding-session", { method: "POST" });
}

/** Reads the account back from the provider (after its onboarding component closes). */
export async function refreshPayoutAccount() {
  return callApi<PayoutAccount>("/v1/balances/me/payout-account/refresh", { method: "POST" });
}
