"use client";

import { FeaturedCollections } from "@/features/listing";
import { useHomeCategory } from "../hooks/useHomeCategory";

/** The home page rows of cars for the category picked in the hero tabs. */
export function HomeCollections() {
  const { category } = useHomeCategory();
  return <FeaturedCollections category={category} />;
}
