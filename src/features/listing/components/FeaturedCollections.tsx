"use client";

import Link from "next/link";
import { CarFront, RotateCw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import type { CollectionCategory } from "../models/CarCollection";
import type { CarSummary } from "../models/CarSummary";
import { useHomeCollections } from "../hooks/useHomeCollections";
import { CarCollectionCarousel } from "./CarCollectionCarousel";
import { CarCollectionSkeleton } from "./CarCollectionSkeleton";

type FeaturedCollectionsProps = {
  /** Selected home page category; the tabs that set it live in the hero. */
  category: CollectionCategory;
  /** What each card shows over its photo (the page puts the save button there). */
  carAction?: (car: CarSummary) => React.ReactNode;
};

/** Rows of real listings matching the selected home page category, with loading, error and empty states. */
export function FeaturedCollections({ category, carAction }: FeaturedCollectionsProps) {
  const { loading, failed, error, collections, noun, retry } = useHomeCollections(category);

  if (loading) {
    return (
      <div className="flex flex-col gap-12" aria-busy="true" aria-label="Loading cars">
        <CarCollectionSkeleton />
        <CarCollectionSkeleton />
      </div>
    );
  }

  if (failed) {
    return (
      <Alert variant="error">
        <AlertTitle>We couldn&apos;t load the cars</AlertTitle>
        <AlertDescription className="flex flex-col items-start gap-3">
          <span>{error?.message ?? "Something went wrong."}</span>
          <Button variant="outline" size="sm" onClick={retry}>
            <RotateCw /> Try again
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (collections.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CarFront />
          </EmptyMedia>
          <EmptyTitle>No {noun} listed yet</EmptyTitle>
          <EmptyDescription>
            {category === "all"
              ? "Hosts are getting their cars ready. Have a car? List it and be the first."
              : "Try another category, or search all cars near you."}
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild>
            {category === "all" ? <Link href="/list-your-car">List your car</Link> : <Link href="/search">Search all cars</Link>}
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-12">
      {collections.map((collection) => (
        <CarCollectionCarousel key={collection.id} collection={collection} carAction={carAction} />
      ))}
    </div>
  );
}
