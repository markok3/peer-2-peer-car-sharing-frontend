import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as favouritesApi from "../api/favouritesApi";

/** Who is looking and which cars they saved. Once per page load: every heart asks, only the first call runs. */
export const loadSavedFavourites = createAppAsyncThunk(
  "favourites/loadSaved",
  async (_: void, { rejectWithValue }) => {
    try {
      return await unwrap(favouritesApi.getSavedFavourites());
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
  { condition: (_, { getState }) => getState().favourites.savedStatus === "idle" },
);

/** The Favourites page. */
export const loadFavourites = createAppAsyncThunk("favourites/loadList", async (_: void, { rejectWithValue }) => {
  try {
    return await unwrap(favouritesApi.getFavourites());
  } catch (error) {
    return rejectWithValue(error as ApiError);
  }
});

/** Saves a car. The heart fills at once (`pending`) and empties again if the API refuses. */
export const saveFavourite = createAppAsyncThunk(
  "favourites/save",
  async (listingId: string, { rejectWithValue }) => {
    try {
      return await unwrap(favouritesApi.saveFavourite(listingId));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
);

/** Removes a car. The heart empties at once (`pending`) and fills again if the API refuses. */
export const removeFavourite = createAppAsyncThunk(
  "favourites/remove",
  async (listingId: string, { rejectWithValue }) => {
    try {
      await unwrap(favouritesApi.removeFavourite(listingId));
      return listingId;
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
);
