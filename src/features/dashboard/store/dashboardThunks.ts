import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as dashboardApi from "../api/dashboardApi";

/** Loads the Dashboard; each visit loads it again (requests and messages change by the minute). */
export const loadHostDashboard = createAppAsyncThunk("dashboard/loadHostDashboard", async (_: void, { rejectWithValue }) => {
  try {
    return await unwrap(dashboardApi.getHostDashboard());
  } catch (error) {
    return rejectWithValue(error as ApiError);
  }
});

/** Loads the Performance tab for a number of months, once per period and page load unless `force`. */
export const loadHostPerformance = createAppAsyncThunk(
  "dashboard/loadHostPerformance",
  async ({ months }: { months: number; force?: boolean }, { rejectWithValue }) => {
    try {
      return await unwrap(dashboardApi.getHostPerformanceReport(months));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  },
  {
    condition: ({ months, force }, { getState }) => {
      const period = getState().dashboard.performance[months];
      return force || !period || period.state === "error";
    },
  },
);
