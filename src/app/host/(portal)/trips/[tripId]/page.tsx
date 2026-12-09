import { Suspense } from "react";
import type { Metadata } from "next";
import { TripView, TripViewSkeleton } from "@/features/booking";
import { TripClaimCard } from "@/features/claims";
import { TripDepositCard, TripMileageCard } from "@/features/payments";
import { GetHelpButton } from "@/features/support";

export const metadata: Metadata = {
  title: "Trip",
};

type HostTripPageProps = PageProps<"/host/trips/[tripId]">;

async function HostTripForId({ params, searchParams }: Pick<HostTripPageProps, "params" | "searchParams">) {
  const { tripId } = await params;
  const { cancel } = await searchParams;
  return (
    <TripView
      bookingId={tripId}
      side="host"
      openCancel={cancel === "1"}
      getHelp={<GetHelpButton side="host" bookingId={tripId} />}
      damageClaim={<TripClaimCard bookingId={tripId} side="host" />}
      securityDeposit={<TripDepositCard bookingId={tripId} side="host" />}
      mileageCharge={<TripMileageCard bookingId={tripId} side="host" />}
    />
  );
}

/**
 * One trip of the host's cars: the same facts as the renter's page, answering a request, and cancelling a confirmed
 * trip (`?cancel=1` opens the cancel dialog, from the calendar's "these days are booked" dialog).
 */
export default function HostTripPage({ params, searchParams }: HostTripPageProps) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <Suspense fallback={<TripViewSkeleton />}>
        <HostTripForId params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
