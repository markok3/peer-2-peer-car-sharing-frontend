"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectHostReviewsEntry } from "../store/reviewsSelectors";
import { loadHostReviews } from "../store/reviewsThunks";

/** The host's Reviews page: their rating and the reviews of all their cars, ten at a time. */
export function useHostReviews() {
  const dispatch = useAppDispatch();
  const entry = useAppSelector(selectHostReviewsEntry);

  useEffect(() => {
    dispatch(loadHostReviews(0));
  }, [dispatch]);

  const page = entry.data?.page ?? 0;
  const loadMore = useCallback(() => dispatch(loadHostReviews(page + 1)), [dispatch, page]);
  const retry = useCallback(() => dispatch(loadHostReviews(0)), [dispatch]);

  return {
    data: entry.data,
    loading: !entry.data && entry.status !== "failed",
    loadingMore: Boolean(entry.data) && entry.status === "loading",
    error: entry.error,
    loadMore,
    retry,
  };
}
