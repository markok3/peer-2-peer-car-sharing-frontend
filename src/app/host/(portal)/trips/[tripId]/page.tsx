import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/skeleton";
import { TripView } from "@/features/booking";

export const metadata: Metadata = {
  title: "Trip",
};

async function HostTripForId({ params }: { params: PageProps<"/host/trips/[tripId]">["params"] }) {
  const { tripId } = await params;
  return <TripView bookingId={tripId} side="host" />;
}

/** One trip of the host's cars: the same facts as the renter's page, and answering a request. */
export default function HostTripPage({ params }: PageProps<"/host/trips/[tripId]">) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
        <HostTripForId params={params} />
      </Suspense>
    </div>
  );
}
