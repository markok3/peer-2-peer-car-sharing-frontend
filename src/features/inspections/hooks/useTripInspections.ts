"use client";

import { useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { makeSelectTripInspections, selectTripInspectionsStatus } from "../store/inspectionsSelectors";
import { loadTripInspections } from "../store/inspectionsThunks";

/**
 * A trip's check-in and check-out, for its trip page (renter or host): whether each is done, and their photos and
 * readings. Reloads when the trip's status changes (`refreshKey`), since a started trip may have a new check-in.
 */
export function useTripInspections(bookingId: string, refreshKey?: string) {
  const dispatch = useAppDispatch();
  const selectInspections = useMemo(() => makeSelectTripInspections(), []);
  const { checkIn, checkOut } = useAppSelector((state) => selectInspections(state, bookingId));
  const status = useAppSelector((state) => selectTripInspectionsStatus(state, bookingId));

  useEffect(() => {
    dispatch(loadTripInspections(bookingId));
  }, [dispatch, bookingId, refreshKey]);

  return {
    checkIn,
    checkOut,
    loaded: status === "loaded",
    checkInDone: checkIn?.status === "COMPLETED",
    checkOutDone: checkOut?.status === "COMPLETED",
  };
}
