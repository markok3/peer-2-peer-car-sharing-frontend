import { Suspense } from "react";
import type { Metadata } from "next";
import { NewCaseSkeleton, NewCaseView } from "@/features/support";

export const metadata: Metadata = {
  title: "Contact support",
};

async function NewCaseForTrip({ searchParams }: Pick<PageProps<"/host/support/new">, "searchParams">) {
  const { bookingId, listingId } = await searchParams;
  return (
    <NewCaseView
      side="host"
      bookingId={typeof bookingId === "string" ? bookingId : null}
      listingId={typeof listingId === "string" ? listingId : null}
    />
  );
}

/**
 * A new support request; `?bookingId=` attaches a trip of the host's cars (from the trip page), `?listingId=` one of
 * the host's cars (from a car we removed, or the email about it).
 */
export default function HostNewSupportCasePage({ searchParams }: PageProps<"/host/support/new">) {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <Suspense fallback={<NewCaseSkeleton />}>
        <NewCaseForTrip searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
