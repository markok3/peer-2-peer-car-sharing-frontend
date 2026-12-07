/** The host's review of the renter with its categories (backend `RenterReviewDetailsResponse`). */
export type RenterReviewDetails = {
  rating: number;
  communication: number;
  cleanliness: number;
  rulesFollowed: number;
  comment: string | null;
  writtenAt: string;
  authorName: string;
  removed: boolean;
};
