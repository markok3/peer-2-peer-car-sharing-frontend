"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  selectBalanceFrozen,
  selectBalancesError,
  selectBalancesState,
  selectBalanceTiles,
  selectEarningViews,
  selectOwed,
} from "../store/balancesSelectors";
import { loadHostBalance } from "../store/balancesThunks";

/** Settings → Payouts: the host's balance and what each trip earned. */
export function useHostBalance() {
  const dispatch = useAppDispatch();
  const state = useAppSelector(selectBalancesState);
  const error = useAppSelector(selectBalancesError);
  const tiles = useAppSelector(selectBalanceTiles);
  const owed = useAppSelector(selectOwed);
  const frozen = useAppSelector(selectBalanceFrozen);
  const earnings = useAppSelector(selectEarningViews);
  const load = useCallback(() => dispatch(loadHostBalance()), [dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  return { state, error: error?.message ?? null, tiles, owed, frozen, earnings, reload: load };
}
