import { createSlice, isFulfilled, isPending, isRejected } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import type { BalancesLoadState, HostBalance } from "../models/HostBalance";
import type { HostEarning } from "../models/HostEarning";
import type { Payout } from "../models/Payout";
import type { PayoutAccount } from "../models/PayoutAccount";
import {
  checkPayoutAccount,
  loadHostBalance,
  loadPayoutAccount,
  openPayoutAccount,
  refreshPayoutAccount,
} from "./balancesThunks";

export type BalancesState = {
  balance: HostBalance | null;
  earnings: HostEarning[];
  payouts: Payout[];
  state: BalancesLoadState;
  error: ApiError | null;
  payoutAccount: PayoutAccount | null;
  payoutAccountState: BalancesLoadState;
  /** Opening or reading back the payout account. */
  payoutAccountBusy: boolean;
  payoutAccountError: ApiError | null;
};

const initialState: BalancesState = {
  balance: null,
  earnings: [],
  payouts: [],
  state: "idle",
  error: null,
  payoutAccount: null,
  payoutAccountState: "idle",
  payoutAccountBusy: false,
  payoutAccountError: null,
};

/** 404 or 501: the backend has no Balances API. */
const failedState = (error: ApiError | undefined): BalancesLoadState =>
  error && (error.status === 404 || error.status === 501) ? "unavailable" : "error";

const accountChanges = [openPayoutAccount, refreshPayoutAccount] as const;

const balancesSlice = createSlice({
  name: "balances",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadHostBalance.pending, (state) => {
        if (state.state !== "ready") state.state = "loading";
      })
      .addCase(loadHostBalance.fulfilled, (state, { payload }) => {
        state.state = "ready";
        state.balance = payload.balance;
        state.earnings = payload.earnings;
        state.payouts = payload.payouts;
        state.error = null;
      })
      .addCase(loadHostBalance.rejected, (state, { payload }) => {
        state.state = failedState(payload);
        state.error = payload ?? null;
      })
      .addCase(loadPayoutAccount.pending, (state) => {
        if (state.payoutAccountState !== "ready") state.payoutAccountState = "loading";
      })
      .addCase(loadPayoutAccount.rejected, (state, { payload }) => {
        state.payoutAccountState = failedState(payload);
        state.payoutAccountError = payload ?? null;
      })
      .addCase(checkPayoutAccount.fulfilled, (state, { payload }) => {
        state.payoutAccount = payload;
      })
      .addMatcher(isPending(...accountChanges), (state) => {
        state.payoutAccountBusy = true;
        state.payoutAccountError = null;
      })
      .addMatcher(isRejected(...accountChanges), (state, action) => {
        state.payoutAccountBusy = false;
        state.payoutAccountError = action.payload ?? {
          status: 0,
          error: "Error",
          message: action.error.message ?? "Something went wrong.",
        };
      })
      .addMatcher(isFulfilled(loadPayoutAccount, ...accountChanges), (state, { payload }) => {
        state.payoutAccountState = "ready";
        state.payoutAccount = payload;
        state.payoutAccountBusy = false;
        state.payoutAccountError = null;
      });
  },
});

export const balancesReducer = balancesSlice.reducer;
