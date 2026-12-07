import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { NewCaseSkeleton, NewCaseView } from "@/features/support";

export const metadata: Metadata = {
  title: "Contact support",
};

async function NewCaseForTrip({ searchParams }: Pick<PageProps<"/support/new">, "searchParams">) {
  const { bookingId } = await searchParams;
  return <NewCaseView side="renter" bookingId={typeof bookingId === "string" ? bookingId : null} />;
}

/** A new support request; `?bookingId=` attaches one of the renter's trips (from the trip page). */
export default function NewSupportCasePage({ searchParams }: PageProps<"/support/new">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 pt-6 pb-16 sm:px-6">
        <Suspense fallback={<NewCaseSkeleton />}>
          <NewCaseForTrip searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
