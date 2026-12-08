"use client";

import Link from "next/link";
import { ChevronRight, FileWarning, RotateCw, Scale, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useClaimList } from "../hooks/useClaims";
import { formatClaimDay, formatClaimMoney } from "../models/claimFormat";
import { claimPath, tripsPath, type ClaimSide } from "../models/ClaimSide";
import { claimStage } from "../models/claimStage";
import type { ClaimSummary } from "../models/ClaimSummary";

type ResolutionCentreViewProps = { side: ClaimSide };

/**
 * The resolution centre (claims v2, like Airbnb's Resolution Center): every damage claim of the account with where it
 * stands, its deadline and what to do next. Answering and paying happen on the claim's page; the trip page still
 * links to its claim.
 */
export function ResolutionCentreView({ side }: ResolutionCentreViewProps) {
  const list = useClaimList(side === "host" ? "mine" : "about-me");
  const staged = list.claims.map((claim) => ({ claim, stage: claimStage(claim, side) }));
  const open = staged.filter(({ stage }) => stage.open);
  const closed = staged.filter(({ stage }) => !stage.open);
  const needAction = staged.filter(({ stage }) => stage.action);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-h2">Resolution centre</h1>
        <p className="text-body-sm text-muted-foreground">
          {side === "host"
            ? "Damage claims you filed after a trip: where each one stands and when the renter pays."
            : "Damage claims about your trips: answer them, see our team's decision and pay what you owe."}
        </p>
      </div>

      {list.failed ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileWarning />
            </EmptyMedia>
            <EmptyTitle>Your claims didn&apos;t load</EmptyTitle>
            <EmptyDescription>{list.errorMessage}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={list.retry}>
              <RotateCw /> Try again
            </Button>
          </EmptyContent>
        </Empty>
      ) : list.loading ? (
        <div className="flex flex-col gap-3" role="status" aria-label="Loading your claims">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-20 rounded-xl" />
          <Skeleton className="h-20 rounded-xl" />
        </div>
      ) : (
        <>
          {needAction.length > 0 && (
            <Alert variant="warning">
              <Scale />
              <AlertTitle>
                {needAction.length === 1 ? "1 claim needs your action" : `${needAction.length} claims need your action`}
              </AlertTitle>
              <AlertDescription>Answer before the deadline, or pay what you owe, from the claim&apos;s page.</AlertDescription>
            </Alert>
          )}
          <Tabs defaultValue="open">
            <TabsList>
              <TabsTrigger value="open">
                Open {open.length > 0 && <Badge variant="secondary">{open.length}</Badge>}
              </TabsTrigger>
              <TabsTrigger value="closed">Closed</TabsTrigger>
            </TabsList>
            <TabsContent value="open" className="pt-2">
              {open.length === 0 ? (
                <NoClaims side={side} closed={false} />
              ) : (
                <ClaimRows rows={open} side={side} />
              )}
            </TabsContent>
            <TabsContent value="closed" className="pt-2">
              {closed.length === 0 ? (
                <NoClaims side={side} closed />
              ) : (
                <ClaimRows rows={closed} side={side} />
              )}
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}

function ClaimRows({
  rows,
  side,
}: {
  rows: { claim: ClaimSummary; stage: ReturnType<typeof claimStage> }[];
  side: ClaimSide;
}) {
  return (
    <ItemGroup className="gap-3">
      {rows.map(({ claim, stage }) => (
        <Item key={claim.id} variant="outline" asChild>
          <Link href={claimPath(side, claim.id)}>
            <ItemMedia variant="icon">
              <FileWarning />
            </ItemMedia>
            <ItemContent>
              <ItemTitle className="flex-wrap">
                {claim.carName ?? "Damage claim"}
                <Badge variant={stage.variant}>{stage.label}</Badge>
              </ItemTitle>
              <ItemDescription>
                {formatClaimMoney(claim.claimedAmount, claim.currency)}{" "}
                {side === "host" ? `claimed from ${claim.renterName}` : `claimed by ${claim.hostName}`} · trip ended{" "}
                {formatClaimDay(claim.tripEndDate)}
              </ItemDescription>
              {stage.nextStep && <p className="text-body-sm">{stage.nextStep}</p>}
            </ItemContent>
            <ItemActions>
              {stage.action === "answer" && (
                <Button size="sm" asChild>
                  <span>Answer</span>
                </Button>
              )}
              {stage.action === "pay" && (
                <Button size="sm" asChild>
                  <span>Pay</span>
                </Button>
              )}
              <ChevronRight className="size-4 text-muted-foreground" />
            </ItemActions>
          </Link>
        </Item>
      ))}
    </ItemGroup>
  );
}

function NoClaims({ side, closed }: { side: ClaimSide; closed: boolean }) {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ShieldCheck />
        </EmptyMedia>
        <EmptyTitle>{closed ? "No closed claims" : "No open claims"}</EmptyTitle>
        <EmptyDescription>
          {closed
            ? "Paid, denied and withdrawn claims show up here."
            : side === "host"
              ? "Found damage after a trip? Claim the repair costs from the trip's page within 72 hours of its end."
              : "Nothing to settle. If a host claims damage after a trip, it shows up here and we email you."}
        </EmptyDescription>
      </EmptyHeader>
      {!closed && side === "host" && (
        <EmptyContent>
          <Button variant="outline" asChild>
            <Link href={tripsPath(side)}>Your trips</Link>
          </Button>
        </EmptyContent>
      )}
    </Empty>
  );
}
