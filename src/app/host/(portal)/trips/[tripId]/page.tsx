import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/skeleton";
import { TripView } from "@/features/booking";

export const metadata: Metadata = {
  title: "Trip",
};

type HostTripPageProps = PageProps<"/host/trips/[tripId]">;

async function HostTripForId({ params, searchParams }: Pick<HostTripPageProps, "params" | "searchParams">) {
  const { tripId } = await params;
  const { cancel } = await searchParams;
  return <TripView bookingId={tripId} side="host" openCancel={cancel === "1"} />;
}

/**
 * One trip of the host's cars: the same facts as the renter's page, answering a request, and cancelling a confirmed
 * trip (`?cancel=1` opens the cancel dialog, from the calendar's "these days are booked" dialog).
 */
export default function HostTripPage({ params, searchParams }: HostTripPageProps) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
        <HostTripForId params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
