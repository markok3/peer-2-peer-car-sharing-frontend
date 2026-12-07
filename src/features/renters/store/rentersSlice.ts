import { createSlice, isFulfilled, isPending, isRejected } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import type { RenterAccount } from "../models/RenterAccount";
import {
  beginLicenseCheck,
  cancelRenterEmailChange,
  closeRenterAccount,
  confirmRenterEmailChange,
  fetchRenterAccount,
  requestRenterEmailChange,
  saveRenterEmailPreferences,
  saveRenterName,
} from "./rentersThunks";

export type RentersState = {
  account: RenterAccount | null;
  /** Loading the account (the first time) or opening a license check. */
  busy: boolean;
  error: ApiError | null;
  /** Saving a setting (email preferences, closing the account). */
  saving: boolean;
  /** Why the last setting could not be saved. */
  saveError: ApiError | null;
};

const initialState: RentersState = { account: null, busy: false, error: null, saving: false, saveError: null };

const settingThunks = [
  saveRenterEmailPreferences,
  closeRenterAccount,
  saveRenterName,
  requestRenterEmailChange,
  confirmRenterEmailChange,
  cancelRenterEmailChange,
] as const;

export const rentersSlice = createSlice({
  name: "renters",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRenterAccount.fulfilled, (state, action) => {
        state.busy = false;
        state.account = action.payload;
      })
      .addCase(beginLicenseCheck.fulfilled, (state) => {
        // Stays busy: the browser is leaving for the provider's page.
        state.busy = true;
      })
      .addMatcher(isPending(fetchRenterAccount, beginLicenseCheck), (state, action) => {
        // Polling in the background does not show a spinner once the account is there.
        state.busy = state.account === null || action.type === beginLicenseCheck.pending.type;
        state.error = null;
      })
      .addMatcher(isRejected(fetchRenterAccount, beginLicenseCheck), (state, action) => {
        state.busy = false;
        state.error = action.payload ?? {
          status: 0,
          error: "Error",
          message: action.error.message ?? "Something went wrong.",
        };
      })
      .addMatcher(isFulfilled(fetchRenterAccount), (state) => {
        state.error = null;
      })
      .addMatcher(isPending(...settingThunks), (state) => {
        state.saving = true;
        state.saveError = null;
      })
      .addMatcher(isFulfilled(...settingThunks), (state, action) => {
        state.saving = false;
        state.account = action.payload;
      })
      .addMatcher(isRejected(...settingThunks), (state, action) => {
        state.saving = false;
        state.saveError = action.payload ?? {
          status: 0,
          error: "Error",
          message: action.error.message ?? "Something went wrong.",
        };
      });
  },
});

export const rentersReducer = rentersSlice.reducer;
