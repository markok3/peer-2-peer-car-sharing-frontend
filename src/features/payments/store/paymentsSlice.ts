import { createSlice, isFulfilled, isPending, isRejected, type PayloadAction } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import type { EarningsSummary, HostPayout, PaymentsLoadState } from "../models/HostPayout";
import type { PaymentMethod } from "../models/PaymentMethod";
import type { TripPayment } from "../models/TripPayment";
import {
  finishCardSetup,
  loadHostPayouts,
  loadPaymentMethods,
  loadTripPayments,
  makeDefaultPaymentMethod,
  removePaymentMethod,
} from "./paymentsThunks";

export type PaymentsState = {
  methods: PaymentMethod[];
  methodsState: PaymentsLoadState;
  tripPayments: TripPayment[];
  tripPaymentsState: PaymentsLoadState;
  earnings: EarningsSummary | null;
  payouts: HostPayout[];
  payoutsState: PaymentsLoadState;
  /** The card being made the default or removed. */
  pendingMethodId: string | null;
  /** Why loading or the last change failed. */
  error: ApiError | null;
};

const initialState: PaymentsState = {
  methods: [],
  methodsState: "idle",
  tripPayments: [],
  tripPaymentsState: "idle",
  earnings: null,
  payouts: [],
  payoutsState: "idle",
  pendingMethodId: null,
  error: null,
};

/** 404 or 501: the backend has no Payments API yet (the module is planned, not built). */
function failedState(error: ApiError | undefined): PaymentsLoadState {
  return error && (error.status === 404 || error.status === 501) ? "unavailable" : "error";
}

const methodChanges = [makeDefaultPaymentMethod, removePaymentMethod] as const;

export const paymentsSlice = createSlice({
  name: "payments",
  initialState,
  reducers: {
    clearPaymentsError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadPaymentMethods.pending, (state) => {
        if (state.methodsState !== "ready") state.methodsState = "loading";
      })
      .addCase(loadPaymentMethods.rejected, (state, action) => {
        state.methodsState = failedState(action.payload);
        state.error = action.payload ?? null;
      })
      .addCase(loadTripPayments.pending, (state) => {
        if (state.tripPaymentsState !== "ready") state.tripPaymentsState = "loading";
      })
      .addCase(loadTripPayments.fulfilled, (state, action) => {
        state.tripPaymentsState = "ready";
        state.tripPayments = action.payload;
      })
      .addCase(loadTripPayments.rejected, (state, action) => {
        state.tripPaymentsState = failedState(action.payload);
      })
      .addCase(loadHostPayouts.pending, (state) => {
        if (state.payoutsState !== "ready") state.payoutsState = "loading";
      })
      .addCase(loadHostPayouts.fulfilled, (state, action) => {
        state.payoutsState = "ready";
        state.earnings = action.payload.earnings;
        state.payouts = action.payload.payouts;
      })
      .addCase(loadHostPayouts.rejected, (state, action) => {
        state.payoutsState = failedState(action.payload);
        state.error = action.payload ?? null;
      })
      .addMatcher(isPending(...methodChanges), (state, action: PayloadAction<unknown, string, { arg: string }>) => {
        state.pendingMethodId = action.meta.arg;
        state.error = null;
      })
      .addMatcher(isRejected(...methodChanges), (state, action) => {
        state.pendingMethodId = null;
        state.error = action.payload ?? {
          status: 0,
          error: "Error",
          message: action.error.message ?? "Something went wrong.",
        };
      })
      .addMatcher(isFulfilled(loadPaymentMethods, finishCardSetup, ...methodChanges), (state, action) => {
        state.methodsState = "ready";
        state.methods = action.payload;
        state.pendingMethodId = null;
        state.error = null;
      });
  },
});

export const { clearPaymentsError } = paymentsSlice.actions;
export const paymentsReducer = paymentsSlice.reducer;
