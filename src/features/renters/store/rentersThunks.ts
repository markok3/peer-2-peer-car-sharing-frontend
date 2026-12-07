import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import type { EmailPreferences } from "@/models/EmailPreferences";
import * as rentersApi from "../api/rentersApi";

/** Loads the renter's account (also used to poll while the license is being checked). */
export const fetchRenterAccount = createAppAsyncThunk(
  "renters/fetchAccount",
  async (_: void, { rejectWithValue }) => {
    try {
      return await unwrap(rentersApi.getMyRenterAccount());
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
);

/** Opens a check at the ID verification provider; resolves with the provider's URL. */
export const beginLicenseCheck = createAppAsyncThunk(
  "renters/beginLicenseCheck",
  async (returnPath: string, { rejectWithValue }) => {
    try {
      return await unwrap(rentersApi.startLicenseCheck(returnPath));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
);

/** Settings → Notifications: saves which optional emails the renter gets. */
export const saveRenterEmailPreferences = createAppAsyncThunk(
  "renters/saveEmailPreferences",
  async (preferences: EmailPreferences, { rejectWithValue }) => {
    try {
      return await unwrap(rentersApi.changeEmailPreferences(preferences));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
);

/** Settings → Login and security: closes the account. */
export const closeRenterAccount = createAppAsyncThunk(
  "renters/closeAccount",
  async (_: void, { rejectWithValue }) => {
    try {
      return await unwrap(rentersApi.closeMyRenterAccount());
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
);
