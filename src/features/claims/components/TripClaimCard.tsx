"use client";

import Link from "next/link";
import { ChevronRight, FileWarning } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useClaimList, useFilingOptions } from "../hooks/useClaims";
import { formatClaimMoment, formatClaimMoney } from "../models/claimFormat";
import { claimPath, fileClaimPath, type ClaimSide } from "../models/ClaimSide";
import { ClaimStatusBadge } from "./ClaimStatusBadge";

type TripClaimCardProps = { bookingId: string; side: ClaimSide };

/**
 * On a trip's page: the damage claim about it, if there is one; for the host of a trip that ended, the way to file
 * one while the window is open. Shows nothing otherwise (the backend says whether a claim can be filed).
 */
export function TripClaimCard({ bookingId, side }: TripClaimCardProps) {
  return side === "host" ? <HostTripClaim bookingId={bookingId} /> : <RenterTripClaim bookingId={bookingId} />;
}

function HostTripClaim({ bookingId }: { bookingId: string }) {
  const view = useFilingOptions(bookingId);
  const options = view.options;
  if (!options) return null;
  if (options.claimId) {
    return <ClaimLink bookingId={bookingId} side="host" />;
  }
  if (!options.canFile) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileWarning className="size-4" /> Found damage after this trip?
        </CardTitle>
        <CardDescription>
          Claim the repair costs from the renter until {formatClaimMoment(options.fileBefore)}.
        </CardDescription>
        <CardAction>
          <Button asChild variant="outline">
            <Link href={fileClaimPath(bookingId)}>Claim damage</Link>
          </Button>
        </CardAction>
      </CardHeader>
    </Card>
  );
}

function RenterTripClaim({ bookingId }: { bookingId: string }) {
  return <ClaimLink bookingId={bookingId} side="renter" />;
}

function ClaimLink({ bookingId, side }: { bookingId: string; side: ClaimSide }) {
  const view = useClaimList(`trip:${bookingId}`);
  const claim = view.claims[0];
  if (!claim) return null;
  return (
    <Card className="transition-colors hover:bg-muted/50">
      <CardHeader className="relative">
        <CardTitle className="flex items-center gap-2">
          <FileWarning className="size-4" />
          <Link href={claimPath(side, claim.id)} className="after:absolute after:inset-0">
            Damage claim
          </Link>
        </CardTitle>
        <CardDescription>
          {formatClaimMoney(claim.claimedAmount, claim.currency)}{" "}
          {side === "host" ? `claimed from ${claim.renterName}` : `claimed by ${claim.hostName}`}
        </CardDescription>
        <CardAction className="flex items-center gap-2">
          <ClaimStatusBadge status={claim.status} side={side} />
          <ChevronRight className="size-4 text-muted-foreground" />
        </CardAction>
      </CardHeader>
    </Card>
  );
}
