"use client";

import Link from "next/link";
import { Heart, RotateCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { useFavourites } from "../hooks/useFavourites";
import { FavouriteCard } from "./FavouriteCard";
import { FavouritesSkeleton } from "./FavouritesSkeleton";

/** The renter's saved cars (/favourites), saved last first, with loading, error and empty states. */
export function FavouritesView() {
  const view = useFavourites();
  const count = view.favourites?.length ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-h2">Favourites</h1>
        <p className="text-body-sm text-muted-foreground">
          {view.favourites && count > 0
            ? `${count} saved ${count === 1 ? "car" : "cars"}`
            : "Cars you save with the heart show up here."}
        </p>
      </div>

      {view.failed ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TriangleAlert />
            </EmptyMedia>
            <EmptyTitle>We couldn&apos;t load your favourites</EmptyTitle>
            <EmptyDescription>{view.errorMessage}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={view.retry}>
              <RotateCw /> Try again
            </Button>
          </EmptyContent>
        </Empty>
      ) : view.loading || !view.favourites ? (
        <FavouritesSkeleton />
      ) : count === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Heart />
            </EmptyMedia>
            <EmptyTitle>No favourites yet</EmptyTitle>
            <EmptyDescription>
              Tap the heart on any car to save it here, so you can find it again when you&apos;re ready to book.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild>
              <Link href="/search">Find a car</Link>
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {view.favourites.map((favourite) => (
            <FavouriteCard key={favourite.listingId} favourite={favourite} onRemove={view.remove} />
          ))}
        </div>
      )}
    </div>
  );
}
