"use server";

import { callApi } from "@/lib/api/serverApi";
import { updateSessionProfile } from "@/lib/auth/updateSessionProfile";
import type { EmailChangeValues, NameValues } from "@/lib/forms/accountSchemas";
import type { EmailPreferences } from "@/models/EmailPreferences";
import type { LicenseCheckStart, RenterAccount } from "../models/RenterAccount";

/**
 * The logged-in renter's own account (`/v1/renters/me`), backend module `renters`. The login is linked to its account
 * at sign-in (`linkLogin`); when that failed (the API was briefly unavailable) there is no account yet, so it is linked
 * now: `PUT /v1/renters/me` opens it, and is safe to repeat.
 */
export async function getMyRenterAccount() {
  const result = await callApi<RenterAccount>("/v1/renters/me");
  if (!result.ok && result.error.status === 404) {
    return callApi<RenterAccount>("/v1/renters/me", { method: "PUT" });
  }
  return result;
}

/**
 * Starts an automatic driver's license check. The renter is sent to the returned `url` (the ID verification
 * provider) and comes back to `returnPath` in this app.
 */
export async function startLicenseCheck(returnPath: string) {
  return callApi<LicenseCheckStart>("/v1/renters/me/license-checks", { method: "POST", body: { returnPath } });
}

/** Which optional emails the renter gets (account and security emails are always sent). */
export async function changeEmailPreferences(preferences: EmailPreferences) {
  return callApi<RenterAccount>("/v1/renters/me/email-preferences", { method: "PUT", body: preferences });
}

/** Closes the renter's account: they can no longer book. */
export async function closeMyRenterAccount() {
  return callApi<RenterAccount>("/v1/renters/me/closure", { method: "POST" });
}

/** Changes the name of the login (Keycloak) and the account, then renews it in the session for the header. */
export async function changeName(name: NameValues) {
  const result = await callApi<RenterAccount>("/v1/renters/me/name", { method: "PUT", body: name });
  if (result.ok) await updateSessionProfile({ name: `${result.data.firstName} ${result.data.lastName}` });
  return result;
}

/** Asks to change the email (needs the current password); the new address gets a confirmation link. */
export async function requestEmailChange(request: Pick<EmailChangeValues, "newEmail" | "currentPassword">) {
  return callApi<RenterAccount>("/v1/renters/me/email-change", { method: "POST", body: request });
}

/** Confirms the email change with the link's token, then renews the email in the session. */
export async function confirmEmailChange(token: string) {
  const result = await callApi<RenterAccount>("/v1/renters/me/email-change/confirmation", {
    method: "POST",
    body: { token },
  });
  if (result.ok) await updateSessionProfile({ email: result.data.email });
  return result;
}

/** Drops the pending email change; its link stops working. */
export async function cancelEmailChange() {
  return callApi<RenterAccount>("/v1/renters/me/email-change/cancellation", { method: "POST" });
}

/** Changes the password (needs the current one); the renter's other sessions are signed out. */
export async function changePassword(request: { currentPassword: string; newPassword: string }) {
  return callApi<void>("/v1/renters/me/password", { method: "PUT", body: request });
}
