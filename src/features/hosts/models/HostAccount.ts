import type { AccountRestriction } from "@/models/AccountRestriction";
import type { EmailPreferences } from "@/models/EmailPreferences";
import type { SmsPreferences } from "./SmsPreferences";

/** What a host account still needs before activation (backend `OnboardingItem`). */
export type OnboardingItem =
  | "PROFILE_PHOTO"
  | "PHONE_NUMBER"
  | "PAYOUT_ACCOUNT"
  | "CONTRACTOR_AGREEMENT";

/** Backend `HostAccountResponse`. */
export type HostAccount = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: "ONBOARDING" | "ACTIVE" | "SUSPENDED" | "CLOSED" | "TERMINATED";
  /** Set while our team has suspended or terminated the account. */
  restriction: AccountRestriction | null;
  /** Public profile photo with its permanent URLs; null until added. */
  profilePhoto: {
    imageId: string;
    thumbnailUrl: string;
    smallUrl: string;
    mediumUrl: string;
    largeUrl: string;
  } | null;
  /** The verified mobile number; null until verified. */
  phoneNumber: string | null;
  agreement: { version: string; acceptedOn: string } | null;
  missingForActivation: OnboardingItem[];
  /** The contractor agreement version the host must accept before activation. */
  requiredAgreementVersion: string;
  /** Optional emails the host wants (Settings → Notifications). */
  emailPreferences: EmailPreferences;
  /** Optional text messages the host wants on their verified mobile number (Settings → Notifications). */
  smsPreferences: SmsPreferences;
  /** A new email waiting for the host to open its confirmation link; null when none is. */
  pendingEmail: string | null;
  /** When that link stops working (ISO instant). */
  pendingEmailExpiresAt: string | null;
};
