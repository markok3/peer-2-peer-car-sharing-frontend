/** Which side of the app a support page belongs to: the renter site or the host portal. */
export type SupportSide = "renter" | "host";

/** Where support lives on each side. */
export const supportHome = (side: SupportSide) => (side === "host" ? "/host/support" : "/support");

export const supportCasePath = (side: SupportSide, caseId: string) => `${supportHome(side)}/${caseId}`;

/** Where a suspended or terminated account appeals. */
export const appealPath = (side: SupportSide) => (side === "host" ? "/host/appeal" : "/appeal");

export const newSupportCasePath = (side: SupportSide, bookingId?: string) =>
  `${supportHome(side)}/new${bookingId ? `?bookingId=${encodeURIComponent(bookingId)}` : ""}`;

/** What a new request is about: one of my trips, or (hosts) one of my cars (support v6). */
export type CaseAbout = { bookingId: string | null; listingId: string | null };
