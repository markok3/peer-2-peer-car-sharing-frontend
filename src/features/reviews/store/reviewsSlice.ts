import { createSlice } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import type { CarReviews } from "../models/CarReviews";
import type { HostReviews } from "../models/HostReviews";
import type { TripReview } from "../models/TripReview";
import {
  loadCarReviews,
  loadHostReviews,
  loadTripReview,
  replyToReview,
  saveCarReview,
  saveRenterReview,
} from "./reviewsThunks";

type Loadable = "idle" | "loading" | "loaded" | "failed";

type TripEntry = {
  review: TripReview | null;
  status: Loadable;
  /** 404: the trip has no reviews (not ended, cancelled, or its period is long over). */
  notReviewable: boolean;
  error: ApiError | null;
};

type ListEntry<T> = { data: T | null; status: Loadable; error: ApiError | null };

export type ReviewsState = {
  /** Trip pages, by booking id. */
  trips: Record<string, TripEntry>;
  /** Car pages, by listing id: the pages loaded so far, appended. */
  cars: Record<string, ListEntry<CarReviews>>;
  /** The host's Reviews page: the pages loaded so far, appended. */
  host: ListEntry<HostReviews>;
};

const initialState: ReviewsState = {
  trips: {},
  cars: {},
  host: { data: null, status: "idle", error: null },
};

const toError = (payload: ApiError | undefined, message: string | undefined): ApiError =>
  payload ?? { status: 0, error: "Error", message: message ?? "Something went wrong." };

const tripEntry = (state: ReviewsState, bookingId: string): TripEntry =>
  (state.trips[bookingId] ??= { review: null, status: "idle", notReviewable: false, error: null });

function storeTrip(state: ReviewsState, review: TripReview) {
  const entry = tripEntry(state, review.bookingId);
  entry.review = review;
  entry.status = "loaded";
  entry.notReviewable = false;
  entry.error = null;
}

const reviewsSlice = createSlice({
  name: "reviews",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadTripReview.pending, (state, { meta }) => {
        const entry = tripEntry(state, meta.arg);
        entry.status = "loading";
        entry.error = null;
      })
      .addCase(loadTripReview.fulfilled, (state, { payload }) => storeTrip(state, payload))
      .addCase(loadTripReview.rejected, (state, { meta, payload, error }) => {
        const entry = tripEntry(state, meta.arg);
        const failure = toError(payload, error.message);
        entry.status = failure.status === 404 ? "loaded" : "failed";
        entry.notReviewable = failure.status === 404;
        entry.error = failure.status === 404 ? null : failure;
      })
      .addCase(saveCarReview.fulfilled, (state, { payload }) => storeTrip(state, payload))
      .addCase(saveRenterReview.fulfilled, (state, { payload }) => storeTrip(state, payload))
      .addCase(replyToReview.fulfilled, (state, { payload }) => {
        storeTrip(state, payload);
        const reply = payload.carReview?.reply ?? null;
        const item = state.host.data?.reviews.find((review) => review.bookingId === payload.bookingId);
        if (item) {
          item.reply = reply;
          item.canReply = false;
        }
      })
      .addCase(loadCarReviews.pending, (state, { meta }) => {
        const entry = (state.cars[meta.arg.listingId] ??= { data: null, status: "idle", error: null });
        entry.status = "loading";
        entry.error = null;
      })
      .addCase(loadCarReviews.fulfilled, (state, { meta, payload }) => {
        const entry = state.cars[meta.arg.listingId];
        entry.status = "loaded";
        entry.data =
          meta.arg.page === 0 || !entry.data
            ? payload
            : { ...payload, reviews: [...entry.data.reviews, ...payload.reviews] };
      })
      .addCase(loadCarReviews.rejected, (state, { meta, payload, error }) => {
        const entry = state.cars[meta.arg.listingId];
        entry.status = "failed";
        entry.error = toError(payload, error.message);
      })
      .addCase(loadHostReviews.pending, (state) => {
        state.host.status = "loading";
        state.host.error = null;
      })
      .addCase(loadHostReviews.fulfilled, (state, { meta, payload }) => {
        state.host.status = "loaded";
        state.host.data =
          meta.arg === 0 || !state.host.data
            ? payload
            : { ...payload, reviews: [...state.host.data.reviews, ...payload.reviews] };
      })
      .addCase(loadHostReviews.rejected, (state, { payload, error }) => {
        state.host.status = "failed";
        state.host.error = toError(payload, error.message);
      });
  },
});

export const reviewsReducer = reviewsSlice.reducer;
