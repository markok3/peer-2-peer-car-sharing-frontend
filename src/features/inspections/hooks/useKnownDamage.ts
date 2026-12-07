"use client";

import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectKnownDamage } from "../store/inspectionsSelectors";
import { loadKnownDamage } from "../store/inspectionsThunks";

/** A car's known damage (not repaired), newest first; null while loading. Public. */
export function useKnownDamage(listingId: string | null) {
  const dispatch = useAppDispatch();
  const damage = useAppSelector((state) => selectKnownDamage(state, listingId));

  useEffect(() => {
    if (listingId) dispatch(loadKnownDamage(listingId));
  }, [dispatch, listingId]);

  return damage;
}
