import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as reviewsApi from "../api/reviewsApi";
import type { CarReviewInput } from "../schemas/carReviewSchema";
import type { RenterReviewInput } from "../schemas/renterReviewSchema";

/** A trip's reviews, for its trip page (renter or host). Loaded again when the trip changes (it may have ended). */
export const loadTripReview = createAppAsyncThunk(
  "reviews/loadTrip",
  async (bookingId: string, { rejectWithValue }) => {
    try {
      return await unwrap(reviewsApi.getTripReview(bookingId));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
);

export const saveCarReview = createAppAsyncThunk(
  "reviews/saveCarReview",
  async ({ bookingId, review }: { bookingId: string; review: CarReviewInput }, { rejectWithValue }) => {
    try {
      return await unwrap(reviewsApi.writeCarReview(bookingId, review));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
);

export const saveRenterReview = createAppAsyncThunk(
  "reviews/saveRenterReview",
  async ({ bookingId, review }: { bookingId: string; review: RenterReviewInput }, { rejectWithValue }) => {
    try {
      return await unwrap(reviewsApi.writeRenterReview(bookingId, review));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
);

/** The host's reply, from the trip page or the Reviews page; both are updated. */
export const replyToReview = createAppAsyncThunk(
  "reviews/reply",
  async ({ bookingId, text }: { bookingId: string; text: string }, { rejectWithValue }) => {
    try {
      return await unwrap(reviewsApi.replyToCarReview(bookingId, text));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
);

/** A page of a car's reviews (page 0 replaces, later pages add). Public. */
export const loadCarReviews = createAppAsyncThunk(
  "reviews/loadCar",
  async ({ listingId, page }: { listingId: string; page: number }, { rejectWithValue }) => {
    try {
      return await unwrap(reviewsApi.getCarReviews(listingId, page));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
);

/** A page of the reviews of the host's cars (page 0 replaces, later pages add). */
export const loadHostReviews = createAppAsyncThunk(
  "reviews/loadHost",
  async (page: number, { rejectWithValue }) => {
    try {
      return await unwrap(reviewsApi.getHostReviews(page));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
);
