"use client";

import { useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { makeSelectCarTripCounts, selectMyTripsStatus } from "../store/bookingSelectors";
import { loadMyTrips } from "../store/bookingThunks";

/**
 * The host's trips on one car, counted for the Delist dialog (car removal v1). Loads the host's trips afresh each time
 * it mounts, so the counts are current when the host is about to confirm.
 */
export function useCarTripCounts(listingId: string) {
  const dispatch = useAppDispatch();
  const selectCounts = useMemo(() => makeSelectCarTripCounts(), []);
  const counts = useAppSelector((state) => selectCounts(state, listingId));
  const status = useAppSelector(selectMyTripsStatus);

  useEffect(() => {
    dispatch(loadMyTrips("HOST"));
  }, [dispatch]);

  return { counts, loading: status === "idle" || status === "loading", failed: status === "failed" };
}
