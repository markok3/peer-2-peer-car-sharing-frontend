/** Backend `SubmitDriverLicenseRequest`. Dates as yyyy-MM-dd. */
export type SubmitDriverLicenseRequest = {
  country: string;
  number: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  expiresOn: string;
};

/** Backend `ChangePayoutAccountRequest`. */
export type ChangePayoutAccountRequest = {
  iban: string;
  accountHolder: string;
};
