import type { CarReviewDetails } from "./CarReviewDetails";
import type { RenterReviewDetails } from "./RenterReviewDetails";

export type TripReviewStatus = "OPEN" | "PUBLISHED" | "CLOSED";

/**
 * A trip's reviews as the caller sees them (backend `TripReviewResponse`). Double-blind: the other side's review is
 * `null` until both wrote or the period ended.
 */
export type TripReview = {
  bookingId: string;
  listingId: string;
  carName: string | null;
  tripEndedOn: string;
  status: TripReviewStatus;
  closesAt: string;
  publishedAt: string | null;
  viewerRole: "RENTER" | "HOST";
  counterpartName: string;
  canWrite: boolean;
  counterpartHasWritten: boolean;
  carReview: CarReviewDetails | null;
  renterReview: RenterReviewDetails | null;
  canReply: boolean;
};
