import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { TripInspectionView } from "@/features/booking";
import { InspectionWizardSkeleton } from "@/features/inspections";

export const metadata: Metadata = {
  title: "Check-out",
};

async function CheckOutForTrip({ params }: { params: PageProps<"/trips/[tripId]/check-out">["params"] }) {
  const { tripId } = await params;
  return <TripInspectionView bookingId={tripId} stage="CHECK_OUT" />;
}

/** The renter's check-out at return: photos of the car, the dashboard and any damage, then the trip ends. */
export default function CheckOutPage({ params }: PageProps<"/trips/[tripId]/check-out">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 pt-4 pb-16 sm:px-6 sm:pt-6">
        <Suspense fallback={<InspectionWizardSkeleton />}>
          <CheckOutForTrip params={params} />
        </Suspense>
      </main>
    </>
  );
}
