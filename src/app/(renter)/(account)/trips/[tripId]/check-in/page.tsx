import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { TripInspectionView } from "@/features/booking";
import { InspectionWizardSkeleton } from "@/features/inspections";
import { TripDepositCard } from "@/features/payments";

export const metadata: Metadata = {
  title: "Check-in",
};

async function CheckInForTrip({ params }: { params: PageProps<"/trips/[tripId]/check-in">["params"] }) {
  const { tripId } = await params;
  return (
    <TripInspectionView
      bookingId={tripId}
      stage="CHECK_IN"
      securityDeposit={<TripDepositCard bookingId={tripId} side="renter" />}
    />
  );
}

/** The renter's check-in at pick-up: photos of the car, the dashboard and any damage, then the trip starts. */
export default function CheckInPage({ params }: PageProps<"/trips/[tripId]/check-in">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 pt-4 pb-16 sm:px-6 sm:pt-6">
        <Suspense fallback={<InspectionWizardSkeleton />}>
          <CheckInForTrip params={params} />
        </Suspense>
      </main>
    </>
  );
}
