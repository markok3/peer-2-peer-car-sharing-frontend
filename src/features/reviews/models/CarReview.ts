import type { ReviewReply } from "./ReviewReply";

/** A renter's published review as lists show it (backend `CarReviewResponse`). */
export type CarReview = {
  bookingId: string;
  listingId: string;
  carName: string | null;
  rating: number;
  comment: string | null;
  authorName: string;
  tripEndedOn: string;
  publishedAt: string;
  reply: ReviewReply | null;
  /** Only on the host's own list: the host may still reply. */
  canReply: boolean;
};
