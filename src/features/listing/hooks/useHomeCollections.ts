"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { collectionCategory } from "../data/collectionCategories";
import type { CollectionCategory } from "../models/CarCollection";
import { makeSelectHomeCollections } from "../store/listingSelectors";
import { loadHomeCollections } from "../store/listingThunks";

/** Home page rows of real listings for a category tab: loads them once per tab and keeps them while browsing. */
export function useHomeCollections(category: CollectionCategory) {
  const dispatch = useAppDispatch();
  const selectHomeCollections = useMemo(() => makeSelectHomeCollections(), []);
  const { status, collections, error } = useAppSelector((state) => selectHomeCollections(state, category));

  useEffect(() => {
    dispatch(loadHomeCollections(category));
  }, [dispatch, category]);

  const retry = useCallback(() => dispatch(loadHomeCollections(category)), [dispatch, category]);

  return {
    loading: status === "idle" || status === "loading",
    failed: status === "failed",
    error,
    collections,
    noun: collectionCategory(category).noun,
    retry,
  };
}
