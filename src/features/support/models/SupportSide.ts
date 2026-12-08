/** Which side of the app a support page belongs to: the renter site or the host portal. */
export type SupportSide = "renter" | "host";

/** Support requests live in Messages (support v6 slice 4): the inbox on each side. */
const messagesPath = (side: SupportSide) => (side === "host" ? "/host/messages" : "/inbox");

/** Messages with only my support requests showing. */
export const supportHome = (side: SupportSide) => `${messagesPath(side)}?filter=support`;

/** One request, opened in the Messages panel. */
export const supportCasePath = (side: SupportSide, caseId: string) =>
  `${messagesPath(side)}/support/${encodeURIComponent(caseId)}`;

/** Where a suspended or terminated account appeals. */
export const appealPath = (side: SupportSide) => (side === "host" ? "/host/appeal" : "/appeal");

/** The full-page "Contact support" form, for links from emails and other pages (`?bookingId=`, `?listingId=`). */
export const newSupportCasePath = (side: SupportSide, bookingId?: string) =>
  `${side === "host" ? "/host/support" : "/support"}/new${bookingId ? `?bookingId=${encodeURIComponent(bookingId)}` : ""}`;

/** What a new request is about: one of my trips, or (hosts) one of my cars (support v6). */
export type CaseAbout = { bookingId: string | null; listingId: string | null };
