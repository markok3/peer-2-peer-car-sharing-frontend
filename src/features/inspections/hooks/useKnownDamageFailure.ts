"use client";

import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectKnownDamageFailed } from "../store/inspectionsSelectors";
import { loadKnownDamage } from "../store/inspectionsThunks";

/** Whether a car's known damage failed to load, and a way to try again. */
export function useKnownDamageFailure(listingId: string) {
  const dispatch = useAppDispatch();
  const failed = useAppSelector((state) => selectKnownDamageFailed(state, listingId));
  const retry = useCallback(() => {
    dispatch(loadKnownDamage(listingId));
  }, [dispatch, listingId]);

  return { failed, retry };
}
