import { createSlice, isFulfilled, isPending, isRejected } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import type { Listing } from "../models/Listing";
import {
  acknowledgeSafety,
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
};

const initialState: ListingState = { current: null, mine: null, busy: false, error: null };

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
