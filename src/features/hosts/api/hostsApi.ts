"use server";

import { callApi } from "@/lib/api/serverApi";
import { updateSessionProfile } from "@/lib/auth/updateSessionProfile";
import type { EmailChangeValues, NameValues } from "@/lib/forms/accountSchemas";
import type { EmailPreferences } from "@/models/EmailPreferences";
import type { HostAccount } from "../models/HostAccount";
import type { SmsPreferences } from "../models/SmsPreferences";

/**
 * The logged-in host's own account (`/v1/hosts/me`), backend module `hosts`. The login is linked to its account at
 * sign-in (`linkLogin`); when that failed (the API was briefly unavailable) there is no account yet, so it is linked
 * now: `PUT /v1/hosts/me` opens it, and is safe to repeat.
 */
export async function getMyHostAccount() {
  const result = await callApi<HostAccount>("/v1/hosts/me");
  if (!result.ok && result.error.status === 404) {
    return callApi<HostAccount>("/v1/hosts/me", { method: "PUT" });
  }
  return result;
}

/** Sets the profile photo, then renews it in the session so the header and sidebar show it at once. */
export async function changeProfilePhoto(imageId: string) {
  const result = await callApi<HostAccount>("/v1/hosts/me/profile-photo", { method: "PUT", body: { imageId } });
  if (result.ok) await updateSessionProfile({ image: result.data.profilePhoto?.thumbnailUrl ?? null });
  return result;
}

/** Texts a one-time code to the number (locally the backend's fake provider only logs it; the code is 000000). */
export async function requestPhoneCode(phoneNumber: string) {
  return callApi<void>("/v1/hosts/me/phone-verification", { method: "POST", body: { phoneNumber } });
}

/** Saves the mobile number with the code texted to it. */
export async function verifyPhoneNumber(phoneNumber: string, code: string) {
  return callApi<HostAccount>("/v1/hosts/me/phone-number", { method: "PUT", body: { phoneNumber, code } });
}

export async function acceptAgreement(version: string) {
  return callApi<HostAccount>("/v1/hosts/me/agreement-acceptance", { method: "POST", body: { version } });
}

export async function activateHostAccount() {
  return callApi<HostAccount>("/v1/hosts/me/activation", { method: "POST" });
}

/** Which optional emails the host gets (account and security emails are always sent). */
export async function changeEmailPreferences(preferences: EmailPreferences) {
  return callApi<HostAccount>("/v1/hosts/me/email-preferences", { method: "PUT", body: preferences });
}

/** Which optional text messages the host gets on their verified mobile number (codes are always sent). */
export async function changeSmsPreferences(preferences: SmsPreferences) {
  return callApi<HostAccount>("/v1/hosts/me/sms-preferences", { method: "PUT", body: preferences });
}

/** Closes the host account: their cars are delisted. */
export async function closeMyHostAccount() {
  return callApi<HostAccount>("/v1/hosts/me/closure", { method: "POST" });
}

/** Changes the name of the login (Keycloak) and the account, then renews it in the session for the header. */
export async function changeName(name: NameValues) {
  const result = await callApi<HostAccount>("/v1/hosts/me/name", { method: "PUT", body: name });
  if (result.ok) await updateSessionProfile({ name: `${result.data.firstName} ${result.data.lastName}` });
  return result;
}

/** Asks to change the email (needs the current password); the new address gets a confirmation link. */
export async function requestEmailChange(request: Pick<EmailChangeValues, "newEmail" | "currentPassword">) {
  return callApi<HostAccount>("/v1/hosts/me/email-change", { method: "POST", body: request });
}

/** Confirms the email change with the link's token, then renews the email in the session. */
export async function confirmEmailChange(token: string) {
  const result = await callApi<HostAccount>("/v1/hosts/me/email-change/confirmation", {
    method: "POST",
    body: { token },
  });
  if (result.ok) await updateSessionProfile({ email: result.data.email });
  return result;
}

/** Drops the pending email change; its link stops working. */
export async function cancelEmailChange() {
  return callApi<HostAccount>("/v1/hosts/me/email-change/cancellation", { method: "POST" });
}

/** Changes the password (needs the current one); the host's other sessions are signed out. */
export async function changePassword(request: { currentPassword: string; newPassword: string }) {
  return callApi<void>("/v1/hosts/me/password", { method: "PUT", body: request });
}
