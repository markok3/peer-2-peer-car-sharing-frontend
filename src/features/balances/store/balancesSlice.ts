import { createSlice } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import type { BalancesLoadState, HostBalance } from "../models/HostBalance";
import type { HostEarning } from "../models/HostEarning";
import { loadHostBalance } from "./balancesThunks";

export type BalancesState = {
  balance: HostBalance | null;
  earnings: HostEarning[];
  state: BalancesLoadState;
  error: ApiError | null;
};

const initialState: BalancesState = { balance: null, earnings: [], state: "idle", error: null };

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
        state.error = null;
      })
      .addCase(loadHostBalance.rejected, (state, { payload }) => {
        state.state = payload && (payload.status === 404 || payload.status === 501) ? "unavailable" : "error";
        state.error = payload ?? null;
      });
  },
});

export const balancesReducer = balancesSlice.reducer;
