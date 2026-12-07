import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import type { EmailPreferences } from "@/models/EmailPreferences";
import type { EmailChangeValues, NameValues } from "@/lib/forms/accountSchemas";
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

/** Settings → Profile: saves the legal name (in Keycloak and the account). */
export const saveRenterName = createAppAsyncThunk(
  "renters/saveName",
  async (name: NameValues, { rejectWithValue }) => {
    try {
      return await unwrap(rentersApi.changeName(name));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
);

/** Settings → Profile: asks to change the email; resolves with the account showing the pending change. */
export const requestRenterEmailChange = createAppAsyncThunk(
  "renters/requestEmailChange",
  async (request: EmailChangeValues, { rejectWithValue }) => {
    try {
      return await unwrap(
        rentersApi.requestEmailChange({ newEmail: request.newEmail, currentPassword: request.currentPassword }),
      );
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
);

/** The confirmation link's page: switches the account to the pending email. */
export const confirmRenterEmailChange = createAppAsyncThunk(
  "renters/confirmEmailChange",
  async (token: string, { rejectWithValue }) => {
    try {
      return await unwrap(rentersApi.confirmEmailChange(token));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
);

export const cancelRenterEmailChange = createAppAsyncThunk(
  "renters/cancelEmailChange",
  async (_: void, { rejectWithValue }) => {
    try {
      return await unwrap(rentersApi.cancelEmailChange());
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
);

/** Settings → Login and security: changes the password. Nothing to keep in the store. */
export const changeRenterPassword = createAppAsyncThunk(
  "renters/changePassword",
  async (request: { currentPassword: string; newPassword: string }, { rejectWithValue }) => {
    try {
      await unwrap(rentersApi.changePassword(request));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
);
