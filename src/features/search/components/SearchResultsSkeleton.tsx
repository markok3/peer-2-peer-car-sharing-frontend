import { Skeleton } from "@/components/ui/skeleton";
import { PageSpinner } from "@/components/ui/spinner";
import { CarCardSkeleton } from "@/features/listing";
import { cn } from "@/lib/utils";

const chipWidths = ["w-20", "w-20", "w-32", "w-20", "w-20", "w-36", "w-28"];

/** Cards shaped like the search results while the first search runs. */
export function SearchResultCardsSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2" aria-hidden="true">
      {Array.from({ length: 4 }, (_, index) => (
        <CarCardSkeleton key={index} variant="result" />
      ))}
    </div>
  );
}

/**
 * Stand-in for the whole search page body while it renders (it reads the searched place from the URL): filter chips,
 * the heading, result cards, and the map area with the large car loader.
 */
export function SearchResultsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading search results">
      <div className="sticky top-16 z-30 border-b bg-background/95 backdrop-blur">
        <div className="px-4 pt-3 sm:px-6 md:hidden">
          <Skeleton className="h-12 w-full rounded-full" />
        </div>
        <div className="flex items-center gap-2 overflow-hidden px-4 py-3 sm:px-6 lg:px-8">
          {chipWidths.map((width, index) => (
            <Skeleton key={index} className={cn("h-9 shrink-0 rounded-full", width)} />
          ))}
        </div>
      </div>
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className="px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col gap-2">
            <Skeleton className="h-7 w-72 max-w-full" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>
          <SearchResultCardsSkeleton />
        </section>
        <aside className="hidden bg-muted lg:sticky lg:top-[125px] lg:flex lg:h-[calc(100dvh-125px)] lg:items-center lg:justify-center">
          <PageSpinner label="Finding cars near you" />
        </aside>
      </div>
    </div>
  );
}
