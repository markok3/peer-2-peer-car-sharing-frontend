import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Stand-in for a compact {@link CarCard} while cars load. */
export function CarCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col overflow-hidden rounded-lg border bg-card shadow-sm", className)}>
      <Skeleton className="aspect-[3/2] rounded-none" />
      <div className="flex flex-col gap-2 p-4">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-4 w-1/4" />
        <div className="flex justify-end pt-1">
          <Skeleton className="h-6 w-24" />
        </div>
      </div>
    </div>
  );
}
