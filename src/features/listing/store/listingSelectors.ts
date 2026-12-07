import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@/store/store";

export const selectCurrentListing = (state: RootState) => state.listing.current;
export const selectMyListings = (state: RootState) => state.listing.mine;
export const selectListingBusy = (state: RootState) => state.listing.busy;
export const selectListingError = (state: RootState) => state.listing.error;

/** Listings the host has not finished yet, newest first: offered for resuming. */
export const selectListingsInProgress = createSelector([selectMyListings], (mine) =>
  (mine ?? []).filter((listing) => listing.status === "IN_PROGRESS"),
);

export const selectCompletedListingSteps = createSelector(
  [selectCurrentListing],
  (listing) => new Set(listing?.completedSteps ?? []),
);
