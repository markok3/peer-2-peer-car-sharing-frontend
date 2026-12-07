import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** Stand-in for the car page while the listing loads: breadcrumb, photo grid, title and specs, text, booking box. */
export function CarDetailsSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading the car">
      <Skeleton className="h-4 w-64 max-w-full" />

      <Skeleton className="aspect-[3/2] w-full rounded-lg md:hidden" />
      <div className="hidden h-[28rem] grid-cols-3 gap-2 md:grid">
        <Skeleton className="col-span-2 rounded-lg" />
        <div className="grid grid-rows-2 gap-2">
          <Skeleton className="rounded-lg" />
          <Skeleton className="rounded-lg" />
        </div>
      </div>

      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-5 w-1/3" />
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-9 w-28 rounded-full" />
            ))}
          </div>
          <div className="mt-6 flex flex-col gap-3">
            <Skeleton className="h-7 w-32" />
            <div className="flex items-center gap-4">
              <Skeleton className="size-16 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          </div>
          <div className="mt-6 flex flex-col gap-3">
            <Skeleton className="h-7 w-40" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <div className="mt-6 flex flex-col gap-3">
            <Skeleton className="h-7 w-48" />
            <div className="grid gap-3 sm:grid-cols-2">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="h-5 w-3/4" />
              ))}
            </div>
          </div>
        </div>

        <Card className="h-fit gap-0 py-0 shadow-md lg:sticky lg:top-24">
          <CardHeader className="gap-2 px-6 pt-6 pb-4">
            <Skeleton className="h-7 w-32" />
            <Skeleton className="h-4 w-24" />
          </CardHeader>
          <CardContent className="flex flex-col gap-5 px-6 pb-6">
            <div className="grid grid-cols-2 gap-2">
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-12 w-full" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
