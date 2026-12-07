/** What a host account still needs before activation (backend `OnboardingItem`). */
export type OnboardingItem =
  | "PROFILE_PHOTO"
  | "PHONE_NUMBER"
  | "DRIVER_LICENSE"
  | "PAYOUT_ACCOUNT"
  | "CONTRACTOR_AGREEMENT";

/** Backend `HostAccountResponse`. */
export type HostAccount = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: "ONBOARDING" | "ACTIVE" | "SUSPENDED" | "CLOSED";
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
  driverLicense: {
    country: string;
    numberLastDigits: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    expiresOn: string;
  } | null;
  payoutAccount: { iban: string; accountHolder: string } | null;
  agreement: { version: string; acceptedOn: string } | null;
  missingForActivation: OnboardingItem[];
  /** The contractor agreement version the host must accept before activation. */
  requiredAgreementVersion: string;
};
