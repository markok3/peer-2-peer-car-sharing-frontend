import type { ReviewReply } from "./ReviewReply";

/** The renter's review of a trip with its categories (backend `CarReviewDetailsResponse`). */
export type CarReviewDetails = {
  rating: number;
  cleanliness: number;
  maintenance: number;
  communication: number;
  convenience: number;
  accuracy: number;
  comment: string | null;
  writtenAt: string;
  authorName: string;
  reply: ReviewReply | null;
  /** Staff took it down; only its author still sees it. */
  removed: boolean;
};
