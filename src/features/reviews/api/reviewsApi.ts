"use server";

import { callApi, callPublicApi } from "@/lib/api/serverApi";
import type { CarReviews } from "../models/CarReviews";
import type { HostReviews } from "../models/HostReviews";
import type { RenterReviews } from "../models/RenterReviews";
import type { TripReview } from "../models/TripReview";
import type { CarReviewInput } from "../schemas/carReviewSchema";
import type { RenterReviewInput } from "../schemas/renterReviewSchema";

// Reviews (backend module `reviews`): `/v1/trip-reviews`, `/v1/car-reviews`, `/v1/renter-reviews`.

/** A trip's reviews as the caller (its renter or host) sees them; 404 when the trip can't be reviewed. */
export async function getTripReview(bookingId: string) {
  return callApi<TripReview>(`/v1/trip-reviews/${encodeURIComponent(bookingId)}`);
}

/** The renter writes or changes their review of the car and host (until published). */
export async function writeCarReview(bookingId: string, review: CarReviewInput) {
  return callApi<TripReview>(`/v1/trip-reviews/${encodeURIComponent(bookingId)}/car-review`, {
    method: "PUT",
    body: { ...review, comment: review.comment.trim() === "" ? null : review.comment.trim() },
  });
}

/** The host writes or changes their review of the renter (until published). */
export async function writeRenterReview(bookingId: string, review: RenterReviewInput) {
  return callApi<TripReview>(`/v1/trip-reviews/${encodeURIComponent(bookingId)}/renter-review`, {
    method: "PUT",
    body: { ...review, comment: review.comment.trim() === "" ? null : review.comment.trim() },
  });
}

/** The host replies once under the renter's published review. */
export async function replyToCarReview(bookingId: string, text: string) {
  return callApi<TripReview>(`/v1/trip-reviews/${encodeURIComponent(bookingId)}/car-review/reply`, {
    method: "PUT",
    body: { text: text.trim() },
  });
}

/** Public: a car's rating, its host's rating and a page of reviews, newest first. */
export async function getCarReviews(listingId: string, page: number) {
  return callPublicApi<CarReviews>(
    `/v1/car-reviews?listingId=${encodeURIComponent(listingId)}&page=${page}&size=6`,
  );
}

/** The calling host: the reviews of all their cars and their rating. */
export async function getHostReviews(page: number) {
  return callApi<HostReviews>(`/v1/car-reviews/mine?page=${page}&size=10`);
}

/** What other hosts said about the renter of this booking (the booking's host only). */
export async function getRenterReviewsOfBooking(bookingId: string) {
  return callApi<RenterReviews>(`/v1/renter-reviews?bookingId=${encodeURIComponent(bookingId)}`);
}
