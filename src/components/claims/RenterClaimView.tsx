"use client";

import { ClaimView } from "@/features/claims";
import { ClaimPaymentCard } from "@/features/payments";

/**
 * A damage claim about one of the renter's trips, with paying what they owe (claims v2). The page puts the two
 * features together: claims shows the claim, payments takes the money.
 */
export function RenterClaimView({ claimId }: { claimId: string }) {
  return (
    <ClaimView
      claimId={claimId}
      side="renter"
      renderPayment={(claim, reload) => <ClaimPaymentCard claimId={claim.id} onPaid={reload} />}
    />
  );
}
