"use client";

import { FeaturedCollections } from "@/features/listing";
import { useHomeCategory } from "../hooks/useHomeCategory";
import { SaveCarButton } from "./SaveCarButton";

/** The home page rows of cars for the category picked in the hero tabs. */
export function HomeCollections() {
  const { category } = useHomeCategory();
  return <FeaturedCollections category={category} carAction={(car) => <SaveCarButton car={car} />} />;
}
