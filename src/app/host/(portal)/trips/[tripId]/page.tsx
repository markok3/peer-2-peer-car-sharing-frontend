import { Suspense } from "react";
import type { Metadata } from "next";
import { TripView, TripViewSkeleton } from "@/features/booking";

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
      <Suspense fallback={<TripViewSkeleton />}>
        <HostTripForId params={params} />
      </Suspense>
    </div>
  );
}
