"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  selectDamageHistory,
  selectDamageHistoryStatus,
  selectInspectionsErrorMessage,
  selectInspectionsSaving,
} from "../store/inspectionsSelectors";
import { loadDamageHistory, repairDamage } from "../store/inspectionsThunks";

/** The host's damage register of one car: known damage first, then what was repaired; marking a repair. */
export function useDamageHistory(listingId: string) {
  const dispatch = useAppDispatch();
  const history = useAppSelector((state) => selectDamageHistory(state, listingId));
  const status = useAppSelector((state) => selectDamageHistoryStatus(state, listingId));
  const saving = useAppSelector(selectInspectionsSaving);
  const errorMessage = useAppSelector(selectInspectionsErrorMessage);

  useEffect(() => {
    dispatch(loadDamageHistory(listingId));
  }, [dispatch, listingId]);

  return {
    known: history?.filter((damage) => damage.status === "ACTIVE") ?? [],
    repaired: history?.filter((damage) => damage.status === "REPAIRED") ?? [],
    loading: history === null && status !== "failed",
    failed: status === "failed",
    errorMessage,
    saving,
    retry: useCallback(() => dispatch(loadDamageHistory(listingId)), [dispatch, listingId]),
    repair: useCallback(
      (damageId: string, note: string | null) => dispatch(repairDamage({ damageId, note })).unwrap(),
      [dispatch],
    ),
  };
}
