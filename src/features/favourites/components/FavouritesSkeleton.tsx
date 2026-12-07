import { Skeleton } from "@/components/ui/skeleton";

/** Stand-in for the Favourites page's grid while it loads: cards shaped like {@link FavouriteCard}. */
export function FavouritesSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="flex flex-col overflow-hidden rounded-lg border bg-card shadow-sm">
          <Skeleton className="aspect-[3/2] rounded-none" />
          <div className="flex flex-col gap-2 p-4">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/3" />
            <div className="flex justify-end pt-2">
              <Skeleton className="h-6 w-24" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
