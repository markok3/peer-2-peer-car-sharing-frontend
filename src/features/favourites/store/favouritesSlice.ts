import { createSlice } from "@reduxjs/toolkit";
import type { AccountKind } from "@/features/auth";
import type { ApiError } from "@/models/ApiError";
import type { Favourite } from "../models/Favourite";
import { loadFavourites, loadSavedFavourites, removeFavourite, saveFavourite } from "./favouritesThunks";

type Loadable = "idle" | "loading" | "loaded" | "failed";

export type FavouritesState = {
  /** Who is looking: a renter has favourites, a visitor is asked to log in, a host is told to use a renter account. */
  viewer: AccountKind | null;
  /** Whether `viewer` and `saved` are known yet. */
  savedStatus: Loadable;
  /** The saved cars by listing id, as the hearts show them (changed optimistically). */
  saved: Record<string, true>;
  /** The latest save or remove request per car, so an older one that fails never undoes a newer one. */
  latestRequest: Record<string, string>;
  /** The Favourites page, saved last first; null until loaded. Removed cars stay here and are hidden by `saved`. */
  list: Favourite[] | null;
  listStatus: Loadable;
  error: ApiError | null;
};

const initialState: FavouritesState = {
  viewer: null,
  savedStatus: "idle",
  saved: {},
  latestRequest: {},
  list: null,
  listStatus: "idle",
  error: null,
};

const toError = (payload: ApiError | undefined, message: string | undefined): ApiError =>
  payload ?? { status: 0, error: "Error", message: message ?? "Something went wrong." };

const favouritesSlice = createSlice({
  name: "favourites",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadSavedFavourites.pending, (state) => {
        state.savedStatus = "loading";
      })
      .addCase(loadSavedFavourites.fulfilled, (state, { payload }) => {
        state.savedStatus = "loaded";
        state.viewer = payload.viewer;
        // Keep toggles made while the ids were loading.
        state.saved = { ...Object.fromEntries(payload.listingIds.map((id) => [id, true as const])), ...state.saved };
      })
      .addCase(loadSavedFavourites.rejected, (state, { payload, error }) => {
        state.savedStatus = "failed";
        state.error = toError(payload, error.message);
      })
      .addCase(loadFavourites.pending, (state) => {
        state.listStatus = "loading";
        state.error = null;
      })
      .addCase(loadFavourites.fulfilled, (state, { payload }) => {
        state.listStatus = "loaded";
        state.list = payload;
        for (const favourite of payload) {
          state.saved[favourite.listingId] = true;
        }
      })
      .addCase(loadFavourites.rejected, (state, { payload, error }) => {
        state.listStatus = "failed";
        state.error = toError(payload, error.message);
      })
      .addCase(saveFavourite.pending, (state, { meta }) => {
        state.saved[meta.arg] = true;
        state.latestRequest[meta.arg] = meta.requestId;
      })
      .addCase(saveFavourite.fulfilled, (state, { payload }) => {
        if (state.list) {
          const others = state.list.filter((favourite) => favourite.listingId !== payload.listingId);
          state.list = [payload, ...others];
        }
      })
      .addCase(saveFavourite.rejected, (state, { meta, payload, error }) => {
        if (state.latestRequest[meta.arg] === meta.requestId) {
          delete state.saved[meta.arg];
        }
        state.error = toError(payload, error.message);
      })
      .addCase(removeFavourite.pending, (state, { meta }) => {
        delete state.saved[meta.arg];
        state.latestRequest[meta.arg] = meta.requestId;
      })
      .addCase(removeFavourite.rejected, (state, { meta, payload, error }) => {
        if (state.latestRequest[meta.arg] === meta.requestId) {
          state.saved[meta.arg] = true;
        }
        state.error = toError(payload, error.message);
      });
  },
});

export const favouritesReducer = favouritesSlice.reducer;
