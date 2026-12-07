import type { CarReview } from "./CarReview";
import type { RatingSummary } from "./RatingSummary";

/** The reviews of all the host's cars (backend `HostReviewsResponse`). */
export type HostReviews = {
  rating: RatingSummary;
  reviews: CarReview[];
  page: number;
  hasMore: boolean;
};
