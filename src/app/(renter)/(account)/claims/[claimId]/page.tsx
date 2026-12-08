import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { RenterClaimView } from "@/components/claims/RenterClaimView";
import { ClaimViewSkeleton } from "@/features/claims";

export const metadata: Metadata = {
  title: "Damage claim",
};

async function ClaimForId({ params }: { params: PageProps<"/claims/[claimId]">["params"] }) {
  const { claimId } = await params;
  return <RenterClaimView claimId={claimId} />;
}

/** A damage claim about one of the renter's trips: accept or dispute it, comment, see the decision, pay. */
export default function ClaimPage({ params }: PageProps<"/claims/[claimId]">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 pt-6 pb-16 sm:px-6">
        <Suspense fallback={<ClaimViewSkeleton />}>
          <ClaimForId params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
