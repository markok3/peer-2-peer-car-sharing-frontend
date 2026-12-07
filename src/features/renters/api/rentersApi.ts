"use server";

import { callApi } from "@/lib/api/serverApi";
import type { LicenseCheckStart, RenterAccount } from "../models/RenterAccount";

/** The logged-in renter's own account (`/v1/renters/me`), backend module `renters`. */
export async function getMyRenterAccount() {
  return callApi<RenterAccount>("/v1/renters/me");
}

/**
 * Starts an automatic driver's license check. The renter is sent to the returned `url` (the ID verification
 * provider) and comes back to `returnPath` in this app.
 */
export async function startLicenseCheck(returnPath: string) {
  return callApi<LicenseCheckStart>("/v1/renters/me/license-checks", { method: "POST", body: { returnPath } });
}
