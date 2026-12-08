/** Whose screens: the host who files claims or the renter who answers them. */
export type ClaimSide = "host" | "renter";

export const claimsPath = (side: ClaimSide) => (side === "host" ? "/host/claims" : "/claims");
export const claimPath = (side: ClaimSide, claimId: string) => `${claimsPath(side)}/${claimId}`;
export const fileClaimPath = (bookingId: string) => `/host/claims/new?trip=${encodeURIComponent(bookingId)}`;
