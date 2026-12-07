"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { makeSelectCarDetails } from "../store/listingSelectors";
import { loadCarDetails } from "../store/listingThunks";

/** The car page of a listing: loads it once and keeps it while browsing. */
export function useCarDetails(listingId: string) {
  const dispatch = useAppDispatch();
  const selectCarDetails = useMemo(() => makeSelectCarDetails(), []);
  const { status, error, notFound, car } = useAppSelector((state) => selectCarDetails(state, listingId));

  useEffect(() => {
    dispatch(loadCarDetails(listingId));
  }, [dispatch, listingId]);

  const retry = useCallback(() => dispatch(loadCarDetails(listingId)), [dispatch, listingId]);

  return {
    loading: status === "idle" || status === "loading",
    notFound,
    failed: status === "failed" && !notFound,
    error,
    car,
    retry,
  };
}
