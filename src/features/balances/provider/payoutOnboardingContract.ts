/**
 * What the rest of the app may use of a payout provider's onboarding: one component that lets the host give their
 * bank and identity details to the provider (never to us), and tells when the host closed it. The provider's SDK is
 * only ever imported under `provider/<name>/`.
 */
export type PayoutOnboardingProps = {
  /** The host closed or finished the provider's form: read the account back from the backend. */
  onExit: () => void;
};
