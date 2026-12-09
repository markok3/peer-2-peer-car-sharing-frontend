import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** Stand-in for "List your car" while the listing loads: the steps on the left (folded on phones), the open step on the right. */
export function ListingWizardSkeleton() {
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[18rem_1fr]" aria-busy="true" aria-label="Loading your listing">
      <Card className="gap-4 lg:gap-6">
        <CardHeader className="space-y-3">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-2 w-full rounded-full" />
          <Skeleton className="h-4 w-16" />
        </CardHeader>
        {/* On phones the step list is folded away (ListingWizard). */}
        <CardContent className="hidden space-y-3 lg:block">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="flex items-center gap-3 px-3 py-1">
              <Skeleton className="size-6 shrink-0 rounded-full" />
              <Skeleton className="h-4 flex-1" />
            </div>
          ))}
        </CardContent>
      </Card>
      <section className="flex max-w-3xl min-w-0 flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-9 w-2/3" />
          <Skeleton className="h-4 w-full" />
        </div>
        {[0, 1, 2].map((index) => (
          <div key={index} className="flex flex-col gap-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
        <div className="flex justify-between">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-32" />
        </div>
      </section>
    </div>
  );
}
