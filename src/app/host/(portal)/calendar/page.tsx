import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/skeleton";
import { HostCalendarView } from "@/features/booking";

export const metadata: Metadata = {
  title: "Calendar",
};

/** The host calendar: trips, requests and blocked days per car (?car=<listingId>). */
export default function HostCalendarPage() {
  return (
    <>
      <h1 className="text-h2">Calendar</h1>
      {/* The car comes from the address (useSearchParams), so the view renders inside <Suspense>. */}
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
        <HostCalendarView />
      </Suspense>
    </>
  );
}
