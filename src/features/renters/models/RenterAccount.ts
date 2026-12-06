/** Backend `RenterAccountResponse`. */
export type RenterAccount = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  driverLicense: {
    number: string;
    issuedOn: string;
    expiresOn: string;
    verified: boolean;
  } | null;
  status: "ACTIVE" | "SUSPENDED" | "CLOSED";
};
