import type { CarReview } from "./CarReview";
import type { RatingSummary } from "./RatingSummary";

/** A car page's reviews (backend `CarReviewsResponse`): `host` is null while the car has no reviews. */
export type CarReviews = {
  car: RatingSummary;
  host: RatingSummary | null;
  reviews: CarReview[];
  page: number;
  hasMore: boolean;
};
