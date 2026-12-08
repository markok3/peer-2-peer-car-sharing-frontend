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
import type { AcceptEarlyReturnRequest, RequestEarlyReturnRequest } from "../models/EarlyReturnRequests";
import { earlyReturnWindow, endableFrom, hasOpenEarlyReturn } from "../models/earlyReturn";
import {
  acceptEarlyReturn,
  acceptRequest,
  cancelTrip,
  declineEarlyReturn,
  declineRequest,
  endTrip,
  loadTrip,
  requestEarlyReturn,
  startTrip,
  withdrawEarlyReturn,
} from "../store/bookingThunks";

/**
 * One trip, for its renter or its host: loads it and offers what that side may do now. The renter starts the trip
 * from the pick-up day and ends it from the return day; the host accepts or declines a request, and cancels a
 * confirmed trip before its pick-up day. During the trip the renter may ask to return early, and the host answers.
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
  const returnWindow = trip ? earlyReturnWindow(trip, today) : null;
  const open = hasOpenEarlyReturn(trip);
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
      allowed: trip !== null && trip.status === "IN_PROGRESS" && today >= endableFrom(trip),
      /** The day the trip can be ended: the agreed early return day, if any (the pick-up day with sameDayReturn). */
      from: trip ? endableFrom(trip) : null,
      run: useCallback(() => dispatch(endTrip(bookingId)).unwrap(), [dispatch, bookingId]),
    },
    /** Host: open requests of the same car for some of the same days (from the host's trip list, when loaded). */
    overlappingCount: trip?.overlapsPendingRequest ? Math.max(overlapping.length, 1) : overlapping.length,
    accept: useCallback(() => dispatch(acceptRequest(bookingId)).unwrap(), [dispatch, bookingId]),
    decline: useCallback(
      (message: string | null) => dispatch(declineRequest({ bookingId, message })).unwrap(),
      [dispatch, bookingId],
    ),
    /** Ending the trip early: the renter asks (and may withdraw), the host accepts or declines. */
    earlyReturn: {
      /** Renter: a trip under way with no open or agreed request and at least one day left to return on. */
      canRequest:
        trip?.status === "IN_PROGRESS" &&
        !open &&
        trip.earlyReturn?.status !== "ACCEPTED" &&
        returnWindow !== null &&
        returnWindow.any,
      /** The first and last day the renter may pick. */
      window: returnWindow,
      /** Host: an open request on a trip under way. */
      canAnswer: trip?.status === "IN_PROGRESS" && open,
      /** Renter: an open request to take back. */
      canWithdraw: trip?.status === "IN_PROGRESS" && open,
      request: useCallback(
        (request: RequestEarlyReturnRequest) => dispatch(requestEarlyReturn({ bookingId, request })).unwrap(),
        [dispatch, bookingId],
      ),
      withdraw: useCallback(() => dispatch(withdrawEarlyReturn(bookingId)).unwrap(), [dispatch, bookingId]),
      accept: useCallback(
        (request: AcceptEarlyReturnRequest) => dispatch(acceptEarlyReturn({ bookingId, request })).unwrap(),
        [dispatch, bookingId],
      ),
      decline: useCallback(
        (message: string | null) => dispatch(declineEarlyReturn({ bookingId, message })).unwrap(),
        [dispatch, bookingId],
      ),
    },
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
