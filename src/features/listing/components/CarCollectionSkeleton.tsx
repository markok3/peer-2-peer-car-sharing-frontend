import { Skeleton } from "@/components/ui/skeleton";
import { CarCardSkeleton } from "./CarCardSkeleton";

/** Stand-in for a home page row while its cars load: a title and as many cards as fit the screen. */
export function CarCollectionSkeleton() {
  return (
    <div aria-hidden="true">
      <Skeleton className="mb-4 h-8 w-72 max-w-full" />
      <div className="flex gap-4 overflow-hidden py-1">
        {Array.from({ length: 4 }, (_, index) => (
          <CarCardSkeleton
            key={index}
            className="shrink-0 basis-[80%] sm:basis-[calc(50%-0.5rem)] lg:basis-[calc(33.333%-0.667rem)] xl:basis-[calc(25%-0.75rem)]"
          />
        ))}
      </div>
    </div>
  );
}
