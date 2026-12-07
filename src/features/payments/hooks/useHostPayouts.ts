"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectEarningsTiles, selectPaymentsError, selectPayoutsState, selectPayoutViews } from "../store/paymentsSelectors";
import { loadHostPayouts } from "../store/paymentsThunks";

/** Settings → Payouts: the host's earnings summary and the payouts sent to their bank. */
export function useHostPayouts() {
  const dispatch = useAppDispatch();
  const tiles = useAppSelector(selectEarningsTiles);
  const payouts = useAppSelector(selectPayoutViews);
  const state = useAppSelector(selectPayoutsState);
  const error = useAppSelector(selectPaymentsError);
  const load = useCallback(() => dispatch(loadHostPayouts()), [dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  return { tiles, payouts, state, error: error?.message ?? null, reload: load };
}
