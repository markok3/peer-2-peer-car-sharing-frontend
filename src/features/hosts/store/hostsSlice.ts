import { createSlice, isAnyOf, isFulfilled, isPending, isRejected } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import type { HostAccount } from "../models/HostAccount";
import {
  acceptHostAgreement,
  activateHost,
  cancelHostEmailChange,
  closeHostAccount,
  confirmHostEmailChange,
  fetchHostAccount,
  requestHostEmailChange,
  saveHostEmailPreferences,
  saveHostName,
  saveHostSmsPreferences,
  savePayoutAccount,
  saveProfilePhoto,
  sendPhoneCode,
  verifyPhone,
} from "./hostsThunks";

export type HostsState = {
  account: HostAccount | null;
  /** A request is running (loading or saving). */
  busy: boolean;
  error: ApiError | null;
};

const initialState: HostsState = { account: null, busy: false, error: null };

const accountThunks = [
  fetchHostAccount,
  saveProfilePhoto,
  verifyPhone,
  savePayoutAccount,
  acceptHostAgreement,
  activateHost,
  saveHostEmailPreferences,
  saveHostSmsPreferences,
  closeHostAccount,
  saveHostName,
  requestHostEmailChange,
  confirmHostEmailChange,
  cancelHostEmailChange,
] as const;

export const hostsSlice = createSlice({
  name: "hosts",
  initialState,
  reducers: {
    clearHostError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(isPending(...accountThunks, sendPhoneCode), (state) => {
        state.busy = true;
        state.error = null;
      })
      .addMatcher(isFulfilled(...accountThunks), (state, action) => {
        state.busy = false;
        state.account = action.payload;
      })
      .addMatcher(isAnyOf(sendPhoneCode.fulfilled), (state) => {
        state.busy = false;
      })
      .addMatcher(isRejected(...accountThunks, sendPhoneCode), (state, action) => {
        state.busy = false;
        state.error = (action.payload as ApiError | undefined) ?? {
          status: 0,
          error: "Error",
          message: action.error.message ?? "Something went wrong.",
        };
      });
  },
});

export const { clearHostError } = hostsSlice.actions;
export const hostsReducer = hostsSlice.reducer;
