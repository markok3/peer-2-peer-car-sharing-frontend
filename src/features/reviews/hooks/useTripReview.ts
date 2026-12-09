"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { format, subDays } from "date-fns";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { makeSelectTripReview } from "../store/reviewsSelectors";
import { loadTripReview } from "../store/reviewsThunks";

/** How often, and how long apart (growing), the reviews of a trip that just ended are asked for again. */
const LATE_TRIES = 4;
const LATE_TRY_DELAY_MS = 1500;

/**
 * A trip's reviews for its trip page. Only a completed trip has reviews, so nothing is asked before; it loads again
 * when the trip's status changes (the renter just ended it).
 *
 * @param tripEndDate the trip's return day (yyyy-MM-dd), to tell a trip that just ended
 */
export function useTripReview(bookingId: string, tripStatus: string | undefined, tripEndDate?: string) {
  const dispatch = useAppDispatch();
  const select = useMemo(() => makeSelectTripReview(), []);
  const view = useAppSelector((state) => select(state, bookingId));
  const completed = tripStatus === "COMPLETED";

  useEffect(() => {
    if (completed) dispatch(loadTripReview(bookingId));
  }, [dispatch, bookingId, completed]);

  // Reviews hears that a trip ended from Booking's event, through the broker, a moment after "End trip": until then
  // it has no reviews for the trip (404) and the card would stay hidden until a reload; while it opens them, a read
  // that opens them too gets 409. A trip that ended lately (its return day is at most a day ago, or still ahead after
  // an early or same-day return) is asked again a few times.
  const [lateTries, setLateTries] = useState(0);
  const [yesterday] = useState(() => format(subDays(new Date(), 1), "yyyy-MM-dd"));
  const endedLately = completed && tripEndDate !== undefined && tripEndDate >= yesterday;
  const notOpenYet = view.notReviewable || view.error?.status === 409;
  useEffect(() => {
    if (!endedLately || !notOpenYet || lateTries >= LATE_TRIES) return;
    const timer = setTimeout(() => {
      setLateTries((tries) => tries + 1);
      dispatch(loadTripReview(bookingId));
    }, LATE_TRY_DELAY_MS * (lateTries + 1));
    return () => clearTimeout(timer);
  }, [endedLately, notOpenYet, lateTries, dispatch, bookingId]);

  const retry = useCallback(() => dispatch(loadTripReview(bookingId)), [dispatch, bookingId]);
  /** Changing a saved review (until published) shows the form again. */
  const [editing, setEditing] = useState(false);

  return {
    ...view,
    shown: completed && !view.notReviewable,
    retry,
    editing,
    startEditing: () => setEditing(true),
    stopEditing: () => setEditing(false),
  };
}
