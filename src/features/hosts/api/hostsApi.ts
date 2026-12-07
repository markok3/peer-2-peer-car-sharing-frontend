"use server";

import { callApi } from "@/lib/api/serverApi";
import type { EmailPreferences } from "@/models/EmailPreferences";
import type { HostAccount } from "../models/HostAccount";
import type { ChangePayoutAccountRequest } from "../models/HostRequests";

/** The logged-in host's own account (`/v1/hosts/me`), backend module `hosts`. */
export async function getMyHostAccount() {
  return callApi<HostAccount>("/v1/hosts/me");
}

export async function changeProfilePhoto(imageId: string) {
  return callApi<HostAccount>("/v1/hosts/me/profile-photo", { method: "PUT", body: { imageId } });
}

/** Sends a one-time code by SMS (in development the backend writes it to its log). */
export async function requestPhoneCode(phoneNumber: string) {
  return callApi<void>("/v1/hosts/me/phone-verification", { method: "POST", body: { phoneNumber } });
}

/** Saves the mobile number; `code` only while verification by SMS is turned on. */
export async function verifyPhoneNumber(phoneNumber: string, code: string | null) {
  return callApi<HostAccount>("/v1/hosts/me/phone-number", { method: "PUT", body: { phoneNumber, code } });
}

export async function changePayoutAccount(request: ChangePayoutAccountRequest) {
  return callApi<HostAccount>("/v1/hosts/me/payout-account", { method: "PUT", body: request });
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

/** Closes the host account: their cars are delisted. */
export async function closeMyHostAccount() {
  return callApi<HostAccount>("/v1/hosts/me/closure", { method: "POST" });
}
