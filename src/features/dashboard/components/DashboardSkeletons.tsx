import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function TilesSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => (
        <Card key={index} className="gap-1.5 py-4 sm:gap-2 sm:py-6">
          <CardHeader className="gap-2 px-4 sm:px-6">
            <Skeleton className="h-4 w-28 max-w-full" />
            <Skeleton className="h-7 w-24 sm:h-8" />
          </CardHeader>
          <CardContent className="px-4 sm:px-6">
            <Skeleton className="h-4 w-40 max-w-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function ListCardSkeleton({ rows }: { rows: number }) {
  return (
    <Card>
      <CardHeader className="gap-2">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-64" />
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="flex items-center gap-3 rounded-md border px-4 py-3">
            <Skeleton className="aspect-[4/3] w-16 rounded-md" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-1/3" />
            </div>
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function ChartCardSkeleton() {
  return (
    <Card>
      <CardHeader className="gap-2">
        <Skeleton className="h-5 w-44" />
        <Skeleton className="h-4 w-72" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-64 w-full" />
      </CardContent>
    </Card>
  );
}

/** The Dashboard while it loads: the same grid as the loaded page. */
export function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Loading your dashboard">
      <TilesSkeleton />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <ListCardSkeleton rows={2} />
          <ListCardSkeleton rows={3} />
        </div>
        <div className="flex flex-col gap-6">
          <ListCardSkeleton rows={1} />
          <ListCardSkeleton rows={2} />
        </div>
      </div>
    </div>
  );
}

/** The Performance tab while a period loads. */
export function PerformanceSkeleton() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Loading your performance">
      <TilesSkeleton />
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCardSkeleton />
        <ChartCardSkeleton />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <ListCardSkeleton rows={4} />
        <ListCardSkeleton rows={4} />
      </div>
    </div>
  );
}
