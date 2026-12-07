"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  selectBookingErrorMessage,
  selectBookingSaving,
  selectHostTripTabs,
  selectMyTripsStatus,
  selectRenterTripTabs,
} from "../store/bookingSelectors";
import { acceptRequest, declineRequest, loadMyTrips } from "../store/bookingThunks";
import type { Booking } from "../models/Booking";

/** The renter's trips, in the tabs Upcoming and Past. */
export function useMyTrips() {
  const dispatch = useAppDispatch();
  const tabs = useAppSelector(selectRenterTripTabs);
  const status = useAppSelector(selectMyTripsStatus);
  const errorMessage = useAppSelector(selectBookingErrorMessage);

  useEffect(() => {
    dispatch(loadMyTrips("RENTER"));
  }, [dispatch]);

  return {
    tabs,
    loading: status === "idle" || status === "loading",
    failed: status === "failed",
    errorMessage,
    retry: useCallback(() => dispatch(loadMyTrips("RENTER")), [dispatch]),
  };
}

/** The host's trips, in the tabs Requests, Upcoming, In progress and History, with answering requests. */
export function useHostTrips() {
  const dispatch = useAppDispatch();
  const tabs = useAppSelector(selectHostTripTabs);
  const status = useAppSelector(selectMyTripsStatus);
  const saving = useAppSelector(selectBookingSaving);
  const errorMessage = useAppSelector(selectBookingErrorMessage);

  const reload = useCallback(() => dispatch(loadMyTrips("HOST")), [dispatch]);
  useEffect(() => {
    reload();
  }, [reload]);

  /** Per request: the other open requests that ask for some of the same days. */
  const overlaps = useMemo(() => {
    const requests = tabs?.requests ?? [];
    const result: Record<string, Booking[]> = {};
    requests.forEach((request) => {
      result[request.id] = requests.filter(
        (other) =>
          other.id !== request.id &&
          other.listingId === request.listingId &&
          other.startDate < request.endDate &&
          request.startDate < other.endDate,
      );
    });
    return result;
  }, [tabs]);

  return {
    tabs,
    overlaps,
    loading: status === "idle" || status === "loading",
    failed: status === "failed",
    saving,
    errorMessage,
    retry: reload,
    // After an answer the lists reload: accepting may have declined overlapping requests.
    accept: useCallback(
      (bookingId: string) => dispatch(acceptRequest(bookingId)).unwrap().finally(reload),
      [dispatch, reload],
    ),
    decline: useCallback(
      (bookingId: string, message: string | null) =>
        dispatch(declineRequest({ bookingId, message })).unwrap().finally(reload),
      [dispatch, reload],
    ),
  };
}
