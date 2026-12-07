import { Card, CardContent, CardDescription, CardFooter, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** A car photo placeholder in a thumbnail's 4:3 frame. */
function ThumbnailSkeleton({ className }: { className?: string }) {
  return <Skeleton className={cn("aspect-[4/3] shrink-0 rounded-md", className)} />;
}

/** One {@link TripCard} while trips load: thumbnail, car and status, dates, total. */
function TripCardSkeleton() {
  return (
    <Card className="flex-row gap-4 p-4">
      <ThumbnailSkeleton className="w-24 sm:w-32" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-16" />
      </div>
    </Card>
  );
}

/** Trip lists (renter's Trips, host's Trips) while they load: the tabs and three trip cards. */
export function TripListSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-busy="true" aria-label="Loading trips">
      <Skeleton className="mb-2 h-9 w-56 rounded-lg" />
      {[0, 1, 2].map((key) => (
        <TripCardSkeleton key={key} />
      ))}
    </div>
  );
}

/** One trip (/trips/[id], /host/trips/[id]) while it loads: back link, car and dates, trip details. */
export function TripViewSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading the trip">
      <Skeleton className="h-8 w-24" />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <ThumbnailSkeleton className="w-full sm:w-40" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-9 w-2/3" />
          <Skeleton className="h-5 w-1/2" />
        </div>
      </div>
      <Skeleton className="h-16 w-full rounded-lg" />
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {[0, 1].map((key) => (
            <div key={key} className="flex gap-3">
              <Skeleton className="size-4 shrink-0 rounded-sm" />
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            </div>
          ))}
          <Separator />
          <div className="flex justify-between gap-4">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-16" />
          </div>
          <div className="flex justify-between gap-4">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-7 w-24" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/** Checkout while the car loads: the trip and the driver's license on the left, the price summary on the right. */
export function CheckoutSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_24rem] lg:items-start" aria-busy="true" aria-label="Loading checkout">
      <div className="flex flex-col gap-6">
        <Skeleton className="h-9 w-64 max-w-full" />
        {[0, 1].map((key) => (
          <Card key={key}>
            <CardHeader>
              <Skeleton className="h-6 w-40" />
              <CardDescription>
                <Skeleton className="h-4 w-3/4" />
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="gap-0 py-0 shadow-md">
        <CardHeader className="p-6">
          <div className="flex gap-4">
            <ThumbnailSkeleton className="w-28" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="flex flex-col gap-3 p-6">
          <div className="flex justify-between gap-4">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-16" />
          </div>
          <Separator />
          <div className="flex justify-between gap-4">
            <Skeleton className="h-5 w-12" />
            <Skeleton className="h-7 w-24" />
          </div>
        </CardContent>
        <CardFooter className="px-6 pb-6">
          <Skeleton className="h-12 w-full" />
        </CardFooter>
      </Card>
    </div>
  );
}

/** Two months of days, as a grid of day cells, while a car's calendar loads. */
export function CalendarMonthsSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-2" aria-hidden="true">
      {[0, 1].map((month) => (
        <div key={month} className={month === 1 ? "hidden md:flex md:flex-col md:gap-3" : "flex flex-col gap-3"}>
          <Skeleton className="mx-auto h-5 w-28" />
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: 35 }, (_, day) => (
              <Skeleton key={day} className="aspect-square rounded-md" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** The host calendar while the host's cars load: the car list, the calendar card and the selection panel. */
export function HostCalendarSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[17rem_1fr]" aria-busy="true" aria-label="Loading the calendar">
      <div className="hidden flex-col gap-2 lg:flex">
        {[0, 1, 2].map((key) => (
          <Card key={key} className="flex-row items-center gap-3 p-3">
            <ThumbnailSkeleton className="w-16" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </Card>
        ))}
      </div>
      <Skeleton className="h-9 w-full lg:hidden" />
      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <Card className="min-w-0 flex-1">
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
          </CardHeader>
          <CardContent>
            <CalendarMonthsSkeleton />
          </CardContent>
        </Card>
        <Card className="xl:w-80">
          <CardHeader>
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
