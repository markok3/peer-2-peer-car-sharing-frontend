/** Backend `HostAccountResponse`. */
export type HostAccount = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: "ONBOARDING" | "ACTIVE" | "SUSPENDED" | "CLOSED";
  payoutAccount: { iban: string; accountHolder: string } | null;
  agreement: { version: string; acceptedOn: string } | null;
  /** The contractor agreement version the host must accept before activation. */
  requiredAgreementVersion: string;
};
