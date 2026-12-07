import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@/store/store";

const selectFavourites = (state: RootState) => state.favourites;

export const selectViewer = (state: RootState) => state.favourites.viewer;
export const selectSavedStatus = (state: RootState) => state.favourites.savedStatus;
export const selectListStatus = (state: RootState) => state.favourites.listStatus;
export const selectFavouritesError = (state: RootState) => state.favourites.error;

export const selectIsSaved = (state: RootState, listingId: string) => Boolean(state.favourites.saved[listingId]);

/** The Favourites page: the loaded list without the cars removed since (they come back on Undo). */
export const selectSavedList = createSelector([selectFavourites], (favourites) =>
  favourites.list?.filter((favourite) => favourites.saved[favourite.listingId]) ?? null,
);
