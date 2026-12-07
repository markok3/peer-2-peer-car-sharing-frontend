import type { CategoryAverage } from "./CategoryAverage";

/** A host's published review of a renter (backend `RenterReviewResponse`). */
export type RenterReviewItem = {
  bookingId: string;
  rating: number;
  comment: string | null;
  authorName: string;
  tripEndedOn: string;
  publishedAt: string;
};

/** What hosts said about a renter (backend `RenterReviewsResponse`). */
export type RenterReviews = {
  renterId: string;
  reviewCount: number;
  rating: number | null;
  categories: CategoryAverage[];
  reviews: RenterReviewItem[];
};
