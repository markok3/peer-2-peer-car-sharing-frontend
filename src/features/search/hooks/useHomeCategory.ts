"use client";

import { useCallback } from "react";
import { collectionCategories, type CollectionCategory } from "@/features/listing";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectHomeCategory } from "../store/searchSelectors";
import { setHomeCategory } from "../store/searchSlice";

/** Selected home page category, shared by the hero tabs and the rows of cars. */
export function useHomeCategory() {
  const dispatch = useAppDispatch();
  const category = useAppSelector(selectHomeCategory);
  const setCategory = useCallback(
    (value: CollectionCategory) => dispatch(setHomeCategory(value)),
    [dispatch],
  );

  return { category, setCategory, categories: collectionCategories };
}
