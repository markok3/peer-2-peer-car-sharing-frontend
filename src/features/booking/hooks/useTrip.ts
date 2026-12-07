"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { todayIso } from "../models/tripDates";
import {
  makeSelectOverlappingRequests,
  selectBookingErrorMessage,
  selectBookingSaving,
  selectTrip,
} from "../store/bookingSelectors";
import { clearBookingError } from "../store/bookingSlice";
import type { CancelBookingRequest } from "../models/CancelBookingRequest";
import { acceptRequest, cancelTrip, declineRequest, endTrip, loadTrip, startTrip } from "../store/bookingThunks";

/**
 * One trip, for its renter or its host: loads it and offers what that side may do now. The renter starts the trip
 * from the pick-up day and ends it from the return day; the host accepts or declines a request, and cancels a
 * confirmed trip before its pick-up day.
 */
export function useTrip(bookingId: string) {
  const dispatch = useAppDispatch();
  const trip = useAppSelector((state) => selectTrip(state, bookingId));
  const saving = useAppSelector(selectBookingSaving);
  const errorMessage = useAppSelector(selectBookingErrorMessage);
  const selectOverlaps = useMemo(() => makeSelectOverlappingRequests(), []);
  const overlapping = useAppSelector((state) => selectOverlaps(state, trip));

  useEffect(() => {
    dispatch(clearBookingError());
    dispatch(loadTrip(bookingId));
  }, [dispatch, bookingId]);

  const today = todayIso();
  return {
    trip,
    loading: trip === null && errorMessage === null,
    saving,
    errorMessage,
    retry: useCallback(() => dispatch(loadTrip(bookingId)), [dispatch, bookingId]),
    /** Renter: may start now, or from which day. */
    start: {
      shown: trip?.status === "CONFIRMED",
      allowed: trip !== null && trip.status === "CONFIRMED" && today >= trip.startDate,
      run: useCallback(() => dispatch(startTrip(bookingId)).unwrap(), [dispatch, bookingId]),
    },
    /** Renter: may end now, or from which day. */
    end: {
      shown: trip?.status === "IN_PROGRESS",
      allowed: trip !== null && trip.status === "IN_PROGRESS" && today >= trip.endDate,
      run: useCallback(() => dispatch(endTrip(bookingId)).unwrap(), [dispatch, bookingId]),
    },
    /** Host: open requests of the same car for some of the same days (from the host's trip list, when loaded). */
    overlappingCount: trip?.overlapsPendingRequest ? Math.max(overlapping.length, 1) : overlapping.length,
    accept: useCallback(() => dispatch(acceptRequest(bookingId)).unwrap(), [dispatch, bookingId]),
    decline: useCallback(
      (message: string | null) => dispatch(declineRequest({ bookingId, message })).unwrap(),
      [dispatch, bookingId],
    ),
    /** Renter or host: may cancel a confirmed trip until the day before pick-up. */
    cancel: {
      allowed: trip !== null && trip.status === "CONFIRMED" && today < trip.startDate,
      run: useCallback(
        (request: CancelBookingRequest) => dispatch(cancelTrip({ bookingId, request })).unwrap(),
        [dispatch, bookingId],
      ),
    },
  };
}
