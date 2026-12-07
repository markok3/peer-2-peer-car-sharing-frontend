import { Skeleton } from "@/components/ui/skeleton";

/** Stand-in for the car page while the listing loads. */
export function CarDetailsSkeleton() {
  return (
    <div className="flex flex-col gap-8" aria-busy="true" aria-label="Loading the car">
      <Skeleton className="h-4 w-64" />
      <Skeleton className="aspect-[3/2] w-full rounded-lg md:aspect-auto md:h-[28rem]" />
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-5 w-1/3" />
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-8 w-24 rounded-full" />
            ))}
          </div>
          <Skeleton className="mt-6 h-32 w-full" />
        </div>
        <Skeleton className="h-96 w-full rounded-lg" />
      </div>
    </div>
  );
}
