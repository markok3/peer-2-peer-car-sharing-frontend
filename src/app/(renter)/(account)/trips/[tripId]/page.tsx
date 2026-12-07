import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { TripView } from "@/features/booking";

export const metadata: Metadata = {
  title: "Trip",
};

async function TripForId({ params }: { params: PageProps<"/trips/[tripId]">["params"] }) {
  const { tripId } = await params;
  return <TripView bookingId={tripId} side="renter" />;
}

/** One of the renter's trips: status, details, and starting or ending it. */
export default function TripPage({ params }: PageProps<"/trips/[tripId]">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 pt-6 pb-16 sm:px-6">
        <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
          <TripForId params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
