import { Skeleton } from "@/components/ui/skeleton";

/** The new request form while the page streams in. */
export function NewCaseSkeleton() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Loading the form">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-16 w-full" />
      <div className="flex flex-col gap-4 rounded-xl border p-6">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-10 w-32" />
      </div>
    </div>
  );
}
