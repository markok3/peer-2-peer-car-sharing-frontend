/** Whose screens: the host who files claims or the renter who answers them. */
export type ClaimSide = "host" | "renter";

/** A claim's page. Claims have no list of their own: they are reached from the trip they belong to. */
export const claimPath = (side: ClaimSide, claimId: string) =>
  `${side === "host" ? "/host/claims" : "/claims"}/${encodeURIComponent(claimId)}`;

/** The trip a claim belongs to, and all trips (where a claim's page leads back to). */
export const tripPath = (side: ClaimSide, bookingId: string) =>
  `${side === "host" ? "/host/trips" : "/trips"}/${encodeURIComponent(bookingId)}`;
export const tripsPath = (side: ClaimSide) => (side === "host" ? "/host/trips" : "/trips");
export const fileClaimPath = (bookingId: string) => `/host/claims/new?trip=${encodeURIComponent(bookingId)}`;
