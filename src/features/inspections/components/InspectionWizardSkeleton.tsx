import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder while the check-in or check-out opens. */
export function InspectionWizardSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy aria-label="Loading">
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-2 w-full" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-full" />
      </div>
      <Skeleton className="aspect-[4/3] w-full" />
    </div>
  );
}
