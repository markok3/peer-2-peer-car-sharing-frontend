import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as balancesApi from "../api/balancesApi";

export const loadHostBalance = createAppAsyncThunk("balances/loadHostBalance", async (_: void, { rejectWithValue }) => {
  try {
    return await unwrap(balancesApi.getHostBalanceOverview());
  } catch (error) {
    return rejectWithValue(error as ApiError);
  }
});
