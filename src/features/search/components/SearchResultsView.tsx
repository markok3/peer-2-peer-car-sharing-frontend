"use client";

import { List, Map as MapIcon, SearchX, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { CarCard } from "@/features/listing";
import { mapConfig } from "@/config/map";
import { cn } from "@/lib/utils";
import { resultCardId, useCarSearch } from "../hooks/useCarSearch";
import { ResultsMap } from "./ResultsMap";
import { SaveCarButton } from "./SaveCarButton";
import { SearchBar } from "./SearchBar";
import { SearchFilterBar } from "./SearchFilterBar";
import { SearchResultCardsSkeleton } from "./SearchResultsSkeleton";

/** Search page body: filter chips, result cards on the left, map on the right (toggle on mobile). */
export function SearchResultsView() {
  const search = useCarSearch();
  const { results, hoveredCarId, setHoveredCarId, selectedCar, mobileView, setMobileView, reset, place } = search;

  return (
    <>
      <div className="sticky top-16 z-30 border-b bg-background/95 backdrop-blur">
        <div className="px-4 pt-3 sm:px-6 md:hidden">
          <SearchBar variant="compact" />
        </div>
        <SearchFilterBar search={search} />
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section aria-labelledby="results-heading" aria-busy={search.loading} className="px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col gap-1">
            <h1 id="results-heading" className="text-h4">
              {search.error
                ? "Search results"
                : search.firstLoad
                ? "Finding cars…"
                : `${results.length} ${results.length === 1 ? "car" : "cars"} available in this area`}
            </h1>
            <p className="text-body-sm text-muted-foreground">
              Prices include host fees. Taxes and protection are added at checkout.
            </p>
          </div>

          {place.status === "not-found" && (
            <Alert variant="warning" className="mb-6">
              <TriangleAlert />
              <AlertTitle>We couldn&apos;t find &ldquo;{place.query}&rdquo;</AlertTitle>
              <AlertDescription>Showing cars around {mapConfig.defaultPlace.name}. Try a city or an address.</AlertDescription>
            </Alert>
          )}

          {search.error ? (
            <Alert variant="destructive">
              <TriangleAlert />
              <AlertTitle>Cars could not be loaded</AlertTitle>
              <AlertDescription>{search.error.message}</AlertDescription>
            </Alert>
          ) : search.firstLoad ? (
            <SearchResultCardsSkeleton />
          ) : results.length === 0 ? (
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <SearchX />
                </EmptyMedia>
                <EmptyTitle>No cars here yet</EmptyTitle>
                <EmptyDescription>
                  {search.activeCount > 0
                    ? "Try a wider price range or fewer filters, or move the map."
                    : "Zoom out or move the map to see cars nearby."}
                </EmptyDescription>
              </EmptyHeader>
              {search.activeCount > 0 && (
                <Button variant="outline" onClick={reset}>
                  Clear filters
                </Button>
              )}
            </Empty>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {results.map((car) => (
                <CarCard
                  key={car.id}
                  id={resultCardId(car.id)}
                  car={car}
                  highlighted={car.id === hoveredCarId || car.id === selectedCar?.id}
                  onHoverChange={(hovered) => setHoveredCarId(hovered ? car.id : null)}
                  action={<SaveCarButton car={car} />}
                  className="scroll-mt-40"
                />
              ))}
            </div>
          )}
        </section>

        {/* Below lg the list view keeps the map laid out but invisible: a hidden (display: none) map never settles,
            so it never reported its area and the list stayed on skeletons. */}
        <aside
          className={cn(
            "fixed inset-x-0 top-[180px] bottom-0 md:top-[125px]",
            "lg:pointer-events-auto lg:visible lg:sticky lg:inset-x-auto lg:top-[125px] lg:bottom-auto lg:z-auto lg:block lg:h-[calc(100dvh-125px)]",
            mobileView === "map" ? "z-20" : "pointer-events-none invisible -z-10",
          )}
        >
          <ResultsMap search={search} />
        </aside>
      </div>

      <Button
        variant="secondary"
        className="fixed bottom-6 left-1/2 z-30 -translate-x-1/2 rounded-full px-5 shadow-lg lg:hidden"
        onClick={() => setMobileView(mobileView === "list" ? "map" : "list")}
      >
        {mobileView === "list" ? (
          <>
            <MapIcon /> Map
          </>
        ) : (
          <>
            <List /> List
          </>
        )}
      </Button>
    </>
  );
}
