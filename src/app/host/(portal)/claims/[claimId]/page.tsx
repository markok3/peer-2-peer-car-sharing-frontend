import { Suspense } from "react";
import type { Metadata } from "next";
import { ClaimView, ClaimViewSkeleton } from "@/features/claims";

export const metadata: Metadata = {
  title: "Damage claim",
};

async function HostClaimForId({ params }: Pick<PageProps<"/host/claims/[claimId]">, "params">) {
  const { claimId } = await params;
  return <ClaimView claimId={claimId} side="host" />;
}

/** One of the host's damage claims: where it stands, the renter's answer, our team's decision, comments. */
export default function HostClaimPage({ params }: PageProps<"/host/claims/[claimId]">) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <Suspense fallback={<ClaimViewSkeleton />}>
        <HostClaimForId params={params} />
      </Suspense>
    </div>
  );
}
