import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { TripView, TripViewSkeleton } from "@/features/booking";
import { TripClaimCard } from "@/features/claims";
import { TripDepositCard, TripMileageCard } from "@/features/payments";
import { GetHelpButton } from "@/features/support";

export const metadata: Metadata = {
  title: "Trip",
};

async function TripForId({ params }: { params: PageProps<"/trips/[tripId]">["params"] }) {
  const { tripId } = await params;
  return (
    <TripView
      bookingId={tripId}
      side="renter"
      getHelp={<GetHelpButton side="renter" bookingId={tripId} />}
      damageClaim={<TripClaimCard bookingId={tripId} side="renter" />}
      securityDeposit={<TripDepositCard bookingId={tripId} side="renter" />}
      mileageCharge={<TripMileageCard bookingId={tripId} side="renter" />}
    />
  );
}

/** One of the renter's trips: status, details, and starting or ending it. */
export default function TripPage({ params }: PageProps<"/trips/[tripId]">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 pt-6 pb-16 sm:px-6">
        <Suspense fallback={<TripViewSkeleton />}>
          <TripForId params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
