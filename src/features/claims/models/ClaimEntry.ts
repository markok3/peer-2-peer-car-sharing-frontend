/** One step of a claim's history (backend `ClaimEntryResponse`). Staff names and notes never reach this app. */
export type ClaimEntry = {
  id: string;
  sequence: number;
  author: "HOST" | "RENTER" | "STAFF" | "SYSTEM";
  authorId: string | null;
  authorName: string | null;
  kind: "FILED" | "ACCEPTED" | "DISPUTED" | "NO_ANSWER" | "COMMENT" | "NOTE" | "DECIDED" | "WITHDRAWN";
  text: string | null;
  internal: boolean;
  postedAt: string;
};
