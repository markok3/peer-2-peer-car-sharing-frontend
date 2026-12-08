"use client";

import { ItemGroup } from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";
import { useClaimList } from "../hooks/useClaims";
import { ClaimListItem } from "./ClaimListItem";

/** Host: the damage claims about one of my cars, newest first (nothing while there are none). */
export function CarClaimsList({ listingId }: { listingId: string }) {
  const view = useClaimList(`mine:${listingId}`);
  if (view.loading) return <Skeleton className="h-20 rounded-lg" />;
  if (view.claims.length === 0) {
    return <p className="text-body-sm text-muted-foreground">No damage claims for this car.</p>;
  }
  return (
    <ItemGroup className="gap-2">
      {view.claims.map((claim) => (
        <ClaimListItem key={claim.id} claim={claim} side="host" />
      ))}
    </ItemGroup>
  );
}
