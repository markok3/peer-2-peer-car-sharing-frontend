"use client";

import { useMemo } from "react";
import { placeholderCollections } from "../data/placeholderCars";
import type { CollectionCategory } from "../models/CarCollection";

/** Home page rows of cars for the given category tab. Static data for now. */
export function useFeaturedCollections(category: CollectionCategory) {
  return useMemo(
    () => placeholderCollections.filter((collection) => collection.categories.includes(category)),
    [category],
  );
}
