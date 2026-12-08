import { unwrap, type ApiResult } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as balancesApi from "../api/balancesApi";
import type { HostBalanceOverview } from "../api/balancesApi";
import * as payoutAccountApi from "../api/payoutAccountApi";
import type { PayoutAccount } from "../models/PayoutAccount";

/** Wraps a server action into a thunk that rejects with the API error. */
function balancesThunk<Arg, Result>(type: string, call: (arg: Arg) => Promise<ApiResult<Result>>) {
  return createAppAsyncThunk(type, async (arg: Arg, { rejectWithValue }) => {
    try {
      return await unwrap(call(arg));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  });
}

export const loadHostBalance = balancesThunk<void, HostBalanceOverview>("balances/loadHostBalance", () =>
  balancesApi.getHostBalanceOverview(),
);

export const loadPayoutAccount = balancesThunk<void, PayoutAccount>("balances/loadPayoutAccount", () =>
  payoutAccountApi.getPayoutAccount(),
);

export const openPayoutAccount = balancesThunk<void, PayoutAccount>("balances/openPayoutAccount", () =>
  payoutAccountApi.openPayoutAccount(),
);

export const refreshPayoutAccount = balancesThunk<void, PayoutAccount>("balances/refreshPayoutAccount", () =>
  payoutAccountApi.refreshPayoutAccount(),
);

/**
 * Reads the account back from the provider again while it checks what the host just submitted. Unlike
 * `refreshPayoutAccount` it leaves the buttons alone and a failure shows nothing: the next check tries again.
 */
export const checkPayoutAccount = balancesThunk<void, PayoutAccount>("balances/checkPayoutAccount", () =>
  payoutAccountApi.refreshPayoutAccount(),
);
