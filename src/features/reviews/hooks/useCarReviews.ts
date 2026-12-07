"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { makeSelectCarReviews } from "../store/reviewsSelectors";
import { loadCarReviews } from "../store/reviewsThunks";

/** A car page's reviews: its rating, its host's rating and the reviews, six at a time. Public. */
export function useCarReviews(listingId: string) {
  const dispatch = useAppDispatch();
  const select = useMemo(() => makeSelectCarReviews(), []);
  const view = useAppSelector((state) => select(state, listingId));

  useEffect(() => {
    dispatch(loadCarReviews({ listingId, page: 0 }));
  }, [dispatch, listingId]);

  const page = view.data?.page ?? 0;
  const loadMore = useCallback(
    () => dispatch(loadCarReviews({ listingId, page: page + 1 })),
    [dispatch, listingId, page],
  );
  const retry = useCallback(() => dispatch(loadCarReviews({ listingId, page: 0 })), [dispatch, listingId]);

  return { ...view, loadMore, retry };
}
