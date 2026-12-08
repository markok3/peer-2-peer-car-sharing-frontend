import type { ListingStepProps } from "./ListingStepProps";

/** What the host's account still needs before activation (backend `OnboardingItem`). */
export type HostOnboardingItem = "PROFILE_PHOTO" | "PHONE_NUMBER" | "PAYOUT_ACCOUNT" | "CONTRACTOR_AGREEMENT";

type HostOnboardingAccount = {
  status: "ONBOARDING" | "ACTIVE" | "SUSPENDED" | "CLOSED" | "TERMINATED";
  missingForActivation: HostOnboardingItem[];
  requiredAgreementVersion: string;
};

/**
 * What "List your car" needs from the host's own account (the hosts feature), handed in by the page, so listing never
 * imports hosts: the account's onboarding state and the two actions the wizard takes on it. Like a backend port owned
 * by the caller: listing says what it needs, the page plugs in the hosts feature's `useHostAccount()`.
 */
export type HostOnboarding = {
  account: HostOnboardingAccount | null;
  stepsDone: { profilePhoto: boolean; phoneNumber: boolean; payout: boolean; agreement: boolean };
  busy: boolean;
  error: { message: string } | null;
  load: () => Promise<HostOnboardingAccount>;
  acceptAgreement: (version: string) => Promise<unknown>;
  activate: () => Promise<unknown>;
};

/** The host's own steps, shown inside the wizard; the hosts feature provides them through the page. */
export type HostStepComponents = Record<
  "profile-photo" | "mobile-number" | "payout",
  (props: ListingStepProps) => React.ReactNode
>;
