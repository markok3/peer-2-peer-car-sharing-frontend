import type { AccountRestriction } from "@/models/AccountRestriction";
import type { EmailPreferences } from "@/models/EmailPreferences";

/** Backend `LicenseCheckResponse`: the renter's latest automatic driver's license check. */
export type LicenseCheck = {
  status: "STARTED" | "IN_REVIEW" | "APPROVED" | "RETRY_NEEDED";
  /** Why the renter should check again; only for RETRY_NEEDED. */
  retryHint: string | null;
  startedAt: string;
  decidedAt: string | null;
};

/** Backend `RenterAccountResponse`. The license is only ever filled in by the ID verification provider. */
export type RenterAccount = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  driverLicense: {
    number: string;
    issuedOn: string | null;
    expiresOn: string;
    verified: boolean;
  } | null;
  licenseCheck: LicenseCheck | null;
  status: "ACTIVE" | "SUSPENDED" | "CLOSED" | "TERMINATED";
  /** Set while our team has suspended or terminated the account. */
  restriction: AccountRestriction | null;
  /** Optional emails the renter wants (Settings → Notifications). */
  emailPreferences: EmailPreferences;
  /** A new email waiting for the renter to open its confirmation link; null when none is. */
  pendingEmail: string | null;
  /** When that link stops working (ISO instant). */
  pendingEmailExpiresAt: string | null;
};

/** Backend `LicenseCheckStartResponse`: where to send the renter to take the photos. */
export type LicenseCheckStart = {
  checkId: string;
  url: string;
};
