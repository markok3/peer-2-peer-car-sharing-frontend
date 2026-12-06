"use client";

import { List, Map as MapIcon, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { CarCard } from "@/features/listing";
import { cn } from "@/lib/utils";
import { useCarSearch } from "../hooks/useCarSearch";
import { ResultsMap } from "./ResultsMap";
import { SearchBar } from "./SearchBar";
import { SearchFilterBar } from "./SearchFilterBar";

/** Search page body: filter chips, result cards on the left, map on the right (toggle on mobile). */
export function SearchResultsView() {
  const search = useCarSearch();
  const { results, hoveredCarId, setHoveredCarId, mobileView, setMobileView, reset } = search;

  return (
    <>
      <div className="sticky top-16 z-30 border-b bg-background/95 backdrop-blur">
        <div className="px-4 pt-3 sm:px-6 md:hidden">
          <SearchBar variant="compact" />
        </div>
        <SearchFilterBar search={search} />
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section aria-labelledby="results-heading" className="px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col gap-1">
            <h1 id="results-heading" className="text-h4">
              {results.length} {results.length === 1 ? "car" : "cars"} available
            </h1>
            <p className="text-body-sm text-muted-foreground">
              Prices include host fees. Taxes and protection are added at checkout.
            </p>
          </div>

          {results.length === 0 ? (
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <SearchX />
                </EmptyMedia>
                <EmptyTitle>No cars match these filters</EmptyTitle>
                <EmptyDescription>Try a wider price range or fewer filters.</EmptyDescription>
              </EmptyHeader>
              <Button variant="outline" onClick={reset}>
                Clear filters
              </Button>
            </Empty>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {results.map((car) => (
                <CarCard
                  key={car.id}
                  car={car}
                  highlighted={car.id === hoveredCarId}
                  onHoverChange={(hovered) => setHoveredCarId(hovered ? car.id : null)}
                />
              ))}
            </div>
          )}
        </section>

        <aside
          className={cn(
            "lg:sticky lg:top-[125px] lg:block lg:h-[calc(100dvh-125px)]",
            mobileView === "map" ? "fixed inset-x-0 top-[180px] bottom-0 z-20 md:top-[125px]" : "hidden",
          )}
        >
          <ResultsMap cars={results} hoveredCarId={hoveredCarId} onHoverChange={setHoveredCarId} />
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
