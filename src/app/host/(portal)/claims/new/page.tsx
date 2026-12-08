import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClaimViewSkeleton, FileClaimView } from "@/features/claims";

export const metadata: Metadata = {
  title: "Claim damage",
};

async function FileClaimForTrip({ searchParams }: Pick<PageProps<"/host/claims/new">, "searchParams">) {
  const { trip } = await searchParams;
  if (typeof trip !== "string" || trip === "") {
    notFound();
  }
  return <FileClaimView bookingId={trip} />;
}

/** "Claim damage" for a trip that ended (`?trip=` the booking), within 3 days of the return. */
export default function FileClaimPage({ searchParams }: PageProps<"/host/claims/new">) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <Suspense fallback={<ClaimViewSkeleton />}>
        <FileClaimForTrip searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
