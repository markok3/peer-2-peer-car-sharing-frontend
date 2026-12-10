import { unwrap, type ApiResult } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as listingApi from "../api/listingApi";
import { collectionCategory } from "../data/collectionCategories";
import type { CollectionCategory } from "../models/CarCollection";
import type { Listing } from "../models/Listing";
import type {
  DescribeCarRequest,
  DescribeVehicleRequest,
  SetAvailabilityRequest,
  SetGoalsRequest,
  SetMonthlyTripsRequest,
} from "../models/ListingRequests";

/** A thunk around a server action that returns the changed listing; rejects with the API error. */
function listingThunk<Arg>(type: string, call: (arg: Arg) => Promise<ApiResult<Listing>>) {
  return createAppAsyncThunk(type, async (arg: Arg, { rejectWithValue }) => {
    try {
      return await unwrap(call(arg));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  });
}

type Step<Request> = { listingId: string; request: Request };

export const loadListing = listingThunk<string>("listing/load", (id) => listingApi.getMyListing(id));
export const startNewListing = listingThunk<void>("listing/start", () => listingApi.startListing());
export const saveCar = listingThunk<Step<DescribeCarRequest>>("listing/saveCar", (a) =>
  listingApi.describeCar(a.listingId, a.request),
);
export const saveGoals = listingThunk<Step<SetGoalsRequest>>("listing/saveGoals", (a) =>
  listingApi.setGoals(a.listingId, a.request),
);
export const saveMonthlyTrips = listingThunk<Step<SetMonthlyTripsRequest>>("listing/saveMonthlyTrips", (a) =>
  listingApi.setMonthlyTrips(a.listingId, a.request),
);
export const saveAvailability = listingThunk<Step<SetAvailabilityRequest>>("listing/saveAvailability", (a) =>
  listingApi.setAvailability(a.listingId, a.request),
);
export const saveVehicleDetails = listingThunk<Step<DescribeVehicleRequest>>("listing/saveVehicleDetails", (a) =>
  listingApi.describeVehicle(a.listingId, a.request),
);
export const savePhotos = listingThunk<Step<string[]>>("listing/savePhotos", (a) =>
  listingApi.arrangePhotos(a.listingId, a.request),
);
export const acknowledgeSafety = listingThunk<Step<string>>("listing/acknowledgeSafety", (a) =>
  listingApi.acknowledgeSafetyStandards(a.listingId, a.request),
);
export const publish = listingThunk<string>("listing/publish", (id) => listingApi.publishListing(id));
export const pause = listingThunk<string>("listing/pause", (id) => listingApi.pauseListing(id));
export const resume = listingThunk<string>("listing/resume", (id) => listingApi.resumeListing(id));
/** Kept out of the slice's shared busy/error: the delist dialog shows its own error (car removal v1). */
export const delist = listingThunk<string>("listing/delist", (id) => listingApi.delistListing(id));

export const loadMyListings = createAppAsyncThunk("listing/loadMine", async (_: void, { rejectWithValue }) => {
  try {
    return await unwrap(listingApi.getMyListings());
  } catch (error) {
    return rejectWithValue(error as ApiError);
  }
});

/** Home page rows of one category tab. Loaded once per tab; again only after a failure (retry). */
export const loadHomeCollections = createAppAsyncThunk(
  "listing/loadHomeCollections",
  async (category: CollectionCategory, { rejectWithValue }) => {
    try {
      return await unwrap(listingApi.getHomeCollections(collectionCategory(category).filter));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
  {
    condition: (category, { getState }) => {
      const status = getState().listing.home[category]?.status;
      return status === undefined || status === "failed";
    },
  },
);

/** The car page's listing (public, no login). Loaded once per car; again only after a failure (retry). */
export const loadCarDetails = createAppAsyncThunk(
  "listing/loadCarDetails",
  async (listingId: string, { rejectWithValue }) => {
    try {
      return await unwrap(listingApi.getPublicListing(listingId));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
  {
    condition: (listingId, { getState }) => {
      const status = getState().listing.details?.[listingId]?.status;
      return status === undefined || status === "failed";
    },
  },
);
