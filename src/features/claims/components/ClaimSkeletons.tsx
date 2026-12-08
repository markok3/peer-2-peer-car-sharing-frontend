import { Skeleton } from "@/components/ui/skeleton";

export function ClaimsSkeleton() {
  return (
    <div className="flex flex-col gap-2" role="status" aria-label="Loading claims">
      {[0, 1, 2].map((row) => (
        <Skeleton key={row} className="h-20 rounded-lg" />
      ))}
    </div>
  );
}

export function ClaimViewSkeleton() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Loading the claim">
      <Skeleton className="h-8 w-28" />
      <Skeleton className="h-10 w-72" />
      <Skeleton className="h-24 rounded-xl" />
      <Skeleton className="h-64 rounded-xl" />
    </div>
  );
}
