"use client";

import type { CollectionCategory } from "../models/CarCollection";
import { useFeaturedCollections } from "../hooks/useFeaturedCollections";
import { CarCollectionCarousel } from "./CarCollectionCarousel";

type FeaturedCollectionsProps = {
  /** Selected home page category; the tabs that set it live in the hero. */
  category: CollectionCategory;
};

/** Rows of cars matching the selected home page category. */
export function FeaturedCollections({ category }: FeaturedCollectionsProps) {
  const collections = useFeaturedCollections(category);

  return (
    <div className="flex flex-col gap-12">
      {collections.map((collection) => (
        <CarCollectionCarousel key={collection.id} collection={collection} />
      ))}
    </div>
  );
}
