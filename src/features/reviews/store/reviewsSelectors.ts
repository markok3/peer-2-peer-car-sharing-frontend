import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@/store/store";

const selectTrips = (state: RootState) => state.reviews.trips;
const selectCars = (state: RootState) => state.reviews.cars;

export const selectTripReviewEntry = (state: RootState, bookingId: string) => state.reviews.trips[bookingId];

export const selectCarReviewsEntry = (state: RootState, listingId: string) => state.reviews.cars[listingId];

export const selectHostReviewsEntry = (state: RootState) => state.reviews.host;

/** What the trip page shows for a trip's reviews. */
export const makeSelectTripReview = () =>
  createSelector([selectTrips, (_: RootState, bookingId: string) => bookingId], (trips, bookingId) => {
    const entry = trips[bookingId];
    return {
      review: entry?.review ?? null,
      loading: !entry || entry.status === "idle" || (entry.status === "loading" && !entry.review),
      notReviewable: entry?.notReviewable ?? false,
      error: entry?.error ?? null,
    };
  });

/** What a car page's reviews section shows. */
export const makeSelectCarReviews = () =>
  createSelector([selectCars, (_: RootState, listingId: string) => listingId], (cars, listingId) => {
    const entry = cars[listingId];
    const data = entry?.data ?? null;
    return {
      data,
      loading: !data && entry?.status !== "failed",
      loadingMore: Boolean(data) && entry?.status === "loading",
      error: entry?.error ?? null,
    };
  });
