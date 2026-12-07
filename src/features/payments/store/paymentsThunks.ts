import { unwrap, type ApiResult } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as paymentsApi from "../api/paymentsApi";
import type { CardSetup } from "../models/CardSetup";
import type { HostPayoutsOverview } from "../models/HostPayout";
import type { PaymentMethod } from "../models/PaymentMethod";
import type { TripPayment } from "../models/TripPayment";

/** Wraps a server action into a thunk that rejects with the API error. */
function paymentsThunk<Arg, Result>(type: string, call: (arg: Arg) => Promise<ApiResult<Result>>) {
  return createAppAsyncThunk(type, async (arg: Arg, { rejectWithValue }) => {
    try {
      return await unwrap(call(arg));
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  });
}

export const loadPaymentMethods = paymentsThunk<void, PaymentMethod[]>("payments/loadMethods", () => paymentsApi.getPaymentMethods());

/** Resolves with the setup for the card fields; nothing is stored. */
export const beginCardSetup = paymentsThunk<void, CardSetup>("payments/beginCardSetup", () => paymentsApi.startCardSetup());

export const finishCardSetup = paymentsThunk("payments/finishCardSetup", (setupId: string) =>
  paymentsApi.addPaymentMethod(setupId),
);

export const makeDefaultPaymentMethod = paymentsThunk("payments/makeDefault", (paymentMethodId: string) =>
  paymentsApi.makeDefaultPaymentMethod(paymentMethodId),
);

export const removePaymentMethod = paymentsThunk("payments/remove", (paymentMethodId: string) =>
  paymentsApi.removePaymentMethod(paymentMethodId),
);

export const loadTripPayments = paymentsThunk<void, TripPayment[]>("payments/loadTripPayments", () => paymentsApi.getTripPayments());

export const loadHostPayouts = paymentsThunk<void, HostPayoutsOverview>("payments/loadHostPayouts", () =>
  paymentsApi.getHostPayoutsOverview(),
);
