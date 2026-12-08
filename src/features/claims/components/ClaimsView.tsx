"use client";

import { FileWarning, RotateCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { ItemGroup } from "@/components/ui/item";
import { useClaimList } from "../hooks/useClaims";
import type { ClaimSide } from "../models/ClaimSide";
import { ClaimListItem } from "./ClaimListItem";
import { ClaimsSkeleton } from "./ClaimSkeletons";

const INTRO: Record<ClaimSide, string> = {
  host: "Claim repair costs for damage found after a trip, within 3 days of the return. The renter accepts or disputes; if they dispute, our team decides.",
  renter:
    "When a host claims repair costs after one of your trips, it shows here. Accept it, or dispute it and our team decides.",
};

/** "Damage claims": the host's claims or the claims about the renter's trips; open ones first. */
export function ClaimsView({ side }: { side: ClaimSide }) {
  const view = useClaimList(side === "host" ? "mine" : "about-me");
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-h2">Damage claims</h1>
        <p className="text-body-sm text-muted-foreground">{INTRO[side]}</p>
      </div>

      {view.failed ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TriangleAlert />
            </EmptyMedia>
            <EmptyTitle>We couldn&apos;t load your claims</EmptyTitle>
            <EmptyDescription>{view.errorMessage}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={view.retry}>
              <RotateCw /> Try again
            </Button>
          </EmptyContent>
        </Empty>
      ) : view.loading ? (
        <ClaimsSkeleton />
      ) : view.claims.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileWarning />
            </EmptyMedia>
            <EmptyTitle>No claims</EmptyTitle>
            <EmptyDescription>
              {side === "host"
                ? "To claim damage, open a trip that has ended and choose \"Claim damage\"."
                : "No host has claimed damage after your trips."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          {view.open.length > 0 && (
            <section aria-labelledby="claims-open" className="flex flex-col gap-3">
              <h2 id="claims-open" className="text-h4">
                Still open
              </h2>
              <ItemGroup className="gap-2">
                {view.open.map((claim) => (
                  <ClaimListItem key={claim.id} claim={claim} side={side} />
                ))}
              </ItemGroup>
            </section>
          )}
          {view.done.length > 0 && (
            <section aria-labelledby="claims-done" className="flex flex-col gap-3">
              <h2 id="claims-done" className="text-h4">
                Closed
              </h2>
              <ItemGroup className="gap-2">
                {view.done.map((claim) => (
                  <ClaimListItem key={claim.id} claim={claim} side={side} />
                ))}
              </ItemGroup>
            </section>
          )}
        </>
      )}
    </div>
  );
}
