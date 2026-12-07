"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { makeSelectTripReview } from "../store/reviewsSelectors";
import { loadTripReview } from "../store/reviewsThunks";

/**
 * A trip's reviews for its trip page. Only a completed trip has reviews, so nothing is asked before; it loads again
 * when the trip's status changes (the renter just ended it).
 */
export function useTripReview(bookingId: string, tripStatus: string | undefined) {
  const dispatch = useAppDispatch();
  const select = useMemo(() => makeSelectTripReview(), []);
  const view = useAppSelector((state) => select(state, bookingId));
  const completed = tripStatus === "COMPLETED";

  useEffect(() => {
    if (completed) dispatch(loadTripReview(bookingId));
  }, [dispatch, bookingId, completed]);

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
