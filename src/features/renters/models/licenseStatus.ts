import { addDays, isAfter, parseISO } from "date-fns";
import type { RenterAccount } from "./RenterAccount";

/**
 * What the renter sees about their driver's license:
 * - `verified`: approved and valid for at least another 30 days (the backend's RenterAccount.RECHECK_DAYS);
 * - `checking`: a check was started or the provider is still reviewing it;
 * - `retry`: the provider could not verify it (with a hint why);
 * - `expiring`: verified, but it expires within 30 days, so the renter checks again;
 * - `none`: never checked.
 */
export type LicenseStatus = "verified" | "checking" | "retry" | "expiring" | "none";

const RECHECK_DAYS = 30;

export function licenseStatusOf(account: RenterAccount, today: Date = new Date()): LicenseStatus {
  const license = account.driverLicense;
  if (license?.verified) {
    return isAfter(parseISO(license.expiresOn), addDays(today, RECHECK_DAYS)) ? "verified" : "expiring";
  }
  switch (account.licenseCheck?.status) {
    case "STARTED":
    case "IN_REVIEW":
      return "checking";
    case "RETRY_NEEDED":
      return "retry";
    default:
      return "none";
  }
}
