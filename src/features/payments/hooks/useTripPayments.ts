"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectTripPaymentsState, selectTripPaymentViews } from "../store/paymentsSelectors";
import { loadTripPayments } from "../store/paymentsThunks";

/** Settings → Payments: what the renter paid for each trip, and refunds. */
export function useTripPayments() {
  const dispatch = useAppDispatch();
  const payments = useAppSelector(selectTripPaymentViews);
  const state = useAppSelector(selectTripPaymentsState);
  const load = useCallback(() => dispatch(loadTripPayments()), [dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  return { payments, state, reload: load };
}
