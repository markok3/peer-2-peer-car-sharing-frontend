import { Skeleton } from "@/components/ui/skeleton";

/** The request list while it loads: rows shaped like `SupportCaseListItem`. */
export function SupportCasesSkeleton() {
  return (
    <div className="flex flex-col gap-3" role="status" aria-label="Loading your requests">
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex flex-col gap-2 rounded-xl border p-4">
          <div className="flex items-center justify-between gap-4">
            <Skeleton className="h-5 w-56" />
            <Skeleton className="h-5 w-24 rounded-full" />
          </div>
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-32" />
        </div>
      ))}
    </div>
  );
}

/** A case page while it loads: the header, a few bubbles and the message box. */
export function CaseViewSkeleton() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Loading your request">
      <Skeleton className="h-8 w-32" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-28 rounded-full" />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-48" />
      </div>
      <div className="flex flex-col gap-4 rounded-xl border p-4">
        <Skeleton className="ml-auto h-14 w-2/3 rounded-2xl" />
        <Skeleton className="h-20 w-3/4 rounded-2xl" />
        <Skeleton className="ml-auto h-10 w-1/2 rounded-2xl" />
        <Skeleton className="h-11 w-full" />
      </div>
    </div>
  );
}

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
