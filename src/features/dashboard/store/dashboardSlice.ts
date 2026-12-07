import { createSlice } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import type { DashboardLoadState, HostDashboard, HostPerformanceReport } from "../models/HostDashboard";
import { loadHostDashboard, loadHostPerformance } from "./dashboardThunks";

type PerformancePeriod = { state: DashboardLoadState; report: HostPerformanceReport | null; error: ApiError | null };

export type DashboardState = {
  overview: HostDashboard | null;
  state: DashboardLoadState;
  error: ApiError | null;
  /** The Performance tab by number of months. */
  performance: Record<number, PerformancePeriod>;
};

const initialState: DashboardState = { overview: null, state: "idle", error: null, performance: {} };

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadHostDashboard.pending, (state) => {
        if (state.state !== "ready") state.state = "loading";
      })
      .addCase(loadHostDashboard.fulfilled, (state, { payload }) => {
        state.state = "ready";
        state.overview = payload;
        state.error = null;
      })
      .addCase(loadHostDashboard.rejected, (state, { payload }) => {
        // Keep what is on screen after a failed refresh; show the error only when there is nothing yet.
        if (!state.overview) state.state = "error";
        state.error = payload ?? null;
      })
      .addCase(loadHostPerformance.pending, (state, { meta }) => {
        const current = state.performance[meta.arg.months];
        state.performance[meta.arg.months] = {
          state: current?.report ? "ready" : "loading",
          report: current?.report ?? null,
          error: null,
        };
      })
      .addCase(loadHostPerformance.fulfilled, (state, { meta, payload }) => {
        state.performance[meta.arg.months] = { state: "ready", report: payload, error: null };
      })
      .addCase(loadHostPerformance.rejected, (state, { meta, payload }) => {
        const current = state.performance[meta.arg.months];
        state.performance[meta.arg.months] = {
          state: current?.report ? "ready" : "error",
          report: current?.report ?? null,
          error: payload ?? null,
        };
      });
  },
});

export const dashboardReducer = dashboardSlice.reducer;
