import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type CarCardSkeletonProps = {
  /** Same variants as {@link CarCard}: "result" adds the location and features lines. */
  variant?: "result" | "compact";
  className?: string;
};

/** Stand-in for a {@link CarCard} while cars load. */
export function CarCardSkeleton({ variant = "compact", className }: CarCardSkeletonProps) {
  return (
    <div className={cn("flex flex-col overflow-hidden rounded-lg border bg-card shadow-sm", className)}>
      <Skeleton className="aspect-[3/2] rounded-none" />
      <div className="flex flex-col gap-2 p-4">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/3" />
        {variant === "result" ? (
          <>
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
          </>
        ) : (
          <Skeleton className="h-4 w-1/4" />
        )}
        <div className="flex justify-end pt-1">
          <Skeleton className="h-6 w-24" />
        </div>
      </div>
    </div>
  );
}
