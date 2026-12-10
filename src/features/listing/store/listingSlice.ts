import { createSlice, isFulfilled, isPending, isRejected } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import type { CollectionCategory } from "../models/CarCollection";
import type { HomeCollections } from "../models/HomeCollections";
import type { Listing } from "../models/Listing";
import type { PublicListing } from "../models/PublicListing";
import {
  acknowledgeSafety,
  delist,
  loadCarDetails,
  loadHomeCollections,
  loadListing,
  loadMyListings,
  pause,
  publish,
  resume,
  saveAvailability,
  saveCar,
  saveGoals,
  saveMonthlyTrips,
  savePhotos,
  saveVehicleDetails,
  startNewListing,
} from "./listingThunks";

export type ListingState = {
  /** The listing open in "List your car". */
  current: Listing | null;
  /** The host's listings ("My cars"); null until loaded. */
  mine: Listing[] | null;
  busy: boolean;
  error: ApiError | null;
  /** Home page rows per category tab (public listings), loaded on first view of the tab. */
  home: Partial<Record<CollectionCategory, HomeCollectionsState>>;
  /** Car pages (public listings) by listing id, kept while browsing. */
  details: Partial<Record<string, CarDetailsState>>;
};

export type HomeCollectionsState = {
  status: "loading" | "succeeded" | "failed";
  data: HomeCollections | null;
  error: ApiError | null;
};

export type CarDetailsState = {
  status: "loading" | "succeeded" | "failed";
  data: PublicListing | null;
  error: ApiError | null;
};

const initialState: ListingState = { current: null, mine: null, busy: false, error: null, home: {}, details: {} };

const listingThunks = [
  loadListing,
  startNewListing,
  saveCar,
  saveGoals,
  saveMonthlyTrips,
  saveAvailability,
  saveVehicleDetails,
  savePhotos,
  acknowledgeSafety,
  publish,
  pause,
  resume,
] as const;

export const listingSlice = createSlice({
  name: "listing",
  initialState,
  reducers: {
    clearListingError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadHomeCollections.pending, (state, action) => {
        state.home[action.meta.arg] = { status: "loading", data: null, error: null };
      })
      .addCase(loadHomeCollections.fulfilled, (state, action) => {
        state.home[action.meta.arg] = { status: "succeeded", data: action.payload, error: null };
      })
      .addCase(loadHomeCollections.rejected, (state, action) => {
        state.home[action.meta.arg] = {
          status: "failed",
          data: null,
          error: action.payload ?? { status: 0, error: "Error", message: action.error.message ?? "Something went wrong." },
        };
      })
      .addCase(loadCarDetails.pending, (state, action) => {
        (state.details ??= {})[action.meta.arg] = { status: "loading", data: null, error: null };
      })
      .addCase(loadCarDetails.fulfilled, (state, action) => {
        (state.details ??= {})[action.meta.arg] = { status: "succeeded", data: action.payload, error: null };
      })
      .addCase(loadCarDetails.rejected, (state, action) => {
        (state.details ??= {})[action.meta.arg] = {
          status: "failed",
          data: null,
          error: action.payload ?? { status: 0, error: "Error", message: action.error.message ?? "Something went wrong." },
        };
      })
      .addCase(delist.fulfilled, (state, action) => {
        if (!state.mine) return;
        const index = state.mine.findIndex((listing) => listing.id === action.payload.id);
        if (index >= 0) state.mine[index] = action.payload;
      })
      .addCase(loadMyListings.fulfilled, (state, action) => {
        state.busy = false;
        state.mine = action.payload;
      })
      .addMatcher(isPending(...listingThunks, loadMyListings), (state) => {
        state.busy = true;
        state.error = null;
      })
      .addMatcher(isFulfilled(...listingThunks), (state, action) => {
        state.busy = false;
        state.current = action.payload;
        if (state.mine) {
          const index = state.mine.findIndex((listing) => listing.id === action.payload.id);
          if (index >= 0) state.mine[index] = action.payload;
          else state.mine.unshift(action.payload);
        }
      })
      .addMatcher(isRejected(...listingThunks, loadMyListings), (state, action) => {
        state.busy = false;
        state.error = (action.payload as ApiError | undefined) ?? {
          status: 0,
          error: "Error",
          message: action.error.message ?? "Something went wrong.",
        };
      });
  },
});

export const { clearListingError } = listingSlice.actions;
export const listingReducer = listingSlice.reducer;
