"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCw, TriangleAlert, Undo2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { useWithdrawClaim } from "../hooks/useClaimActions";
import { useClaim } from "../hooks/useClaims";
import { formatClaimDay, formatClaimMoment, formatClaimMoney } from "../models/claimFormat";
import { resolutionCentrePath, tripPath, type ClaimSide } from "../models/ClaimSide";
import { claimStage } from "../models/claimStage";
import { DECISION_REASON, type DamageClaim } from "../models/DamageClaim";
import { ClaimAnswerCard } from "./ClaimAnswerCard";
import { ClaimHistory } from "./ClaimHistory";
import { ClaimItemsCard } from "./ClaimItemsCard";
import { ClaimViewSkeleton } from "./ClaimSkeletons";
import { ClaimStatusBadge } from "./ClaimStatusBadge";

type ClaimViewProps = {
  claimId: string;
  side: ClaimSide;
  /**
   * The renter's way to pay what they owe (claims v2), put in by the page from the payments feature; `reload`
   * shows the claim again once it is paid.
   */
  renderPayment?: (claim: DamageClaim, reload: () => void) => ReactNode;
};

/**
 * One damage claim: where it stands, what is claimed with the photos and the damage reported at return, the renter's
 * answer (the renter gives it here), our team's decision, paying what is owed, and the history with comments. The
 * host may withdraw it while it is open.
 */
export function ClaimView({ claimId, side, renderPayment }: ClaimViewProps) {
  const view = useClaim(claimId);
  // The way back is the resolution centre, where every claim is; the trip is linked in the header.
  const back = (
    <Button asChild variant="ghost" size="sm" className="w-fit">
      <Link href={resolutionCentrePath(side)}>
        <ArrowLeft /> Resolution centre
      </Link>
    </Button>
  );

  if (view.failed) {
    return (
      <div className="flex flex-col gap-6">
        {back}
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TriangleAlert />
            </EmptyMedia>
            <EmptyTitle>{view.notFound ? "We couldn't find this claim" : "The claim didn't load"}</EmptyTitle>
            <EmptyDescription>{view.notFound ? "Check the link." : view.errorMessage}</EmptyDescription>
          </EmptyHeader>
          {!view.notFound && (
            <EmptyContent>
              <Button variant="outline" onClick={view.retry}>
                <RotateCw /> Try again
              </Button>
            </EmptyContent>
          )}
        </Empty>
      </div>
    );
  }
  if (view.loading || !view.claim) {
    return <ClaimViewSkeleton />;
  }

  const claim = view.claim;
  const tripHref = tripPath(side, claim.bookingId);
  const stage = claimStage(claim, side);
  return (
    <div className="flex flex-col gap-6">
      {back}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <ClaimStatusBadge status={claim.status} side={side} />
            {claim.payment && <Badge variant={stage.variant}>{stage.label}</Badge>}
          </div>
          <h1 className="text-h2 wrap-anywhere">Damage claim: {claim.carName ?? "car"}</h1>
          <p className="text-body-sm text-muted-foreground">
            {formatClaimMoney(claim.claimedAmount, claim.currency)}{" "}
            {side === "host" ? `claimed from ${claim.renterName}` : `claimed by ${claim.hostName}`} ·{" "}
            <Link href={tripHref} className="text-primary hover:underline">
              Trip {formatClaimDay(claim.tripStartDate)} to {formatClaimDay(claim.tripEndDate)}
            </Link>
          </p>
        </div>
        {side === "host" && claim.canWithdraw && <WithdrawButton claimId={claim.id} renterName={claim.renterName} />}
      </div>

      <StateAlert claim={claim} side={side} />
      {side === "renter" && claim.payment && claim.payment.status !== "PAID" && renderPayment?.(claim, view.retry)}
      {side === "renter" && claim.canAnswer && <ClaimAnswerCard claim={claim} />}
      {claim.answer && (
        <Alert variant={claim.answer.answer === "ACCEPTED" ? "success" : "info"}>
          <AlertTitle>
            {side === "renter" ? "You" : claim.renterName}{" "}
            {claim.answer.answer === "ACCEPTED" ? "accepted the claim" : "disputed the claim"},{" "}
            {formatClaimMoment(claim.answer.answeredAt)}
          </AlertTitle>
          {claim.answer.comment && (
            <AlertDescription className="whitespace-pre-wrap">{claim.answer.comment}</AlertDescription>
          )}
        </Alert>
      )}
      <ClaimItemsCard claim={claim} />
      <ClaimHistory claim={claim} />
    </div>
  );
}

function WithdrawButton({ claimId, renterName }: { claimId: string; renterName: string }) {
  const withdraw = useWithdrawClaim(claimId);
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline">
          <Undo2 /> Withdraw claim
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Withdraw this claim?</AlertDialogTitle>
          <AlertDialogDescription>
            {renterName} won&apos;t owe anything for it and we let them know. You can&apos;t file another claim for this
            trip.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction onClick={() => void withdraw()}>Withdraw</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function StateAlert({ claim, side }: { claim: DamageClaim; side: ClaimSide }) {
  const claimed = formatClaimMoney(claim.claimedAmount, claim.currency);
  if (claim.decision) {
    const owed = formatClaimMoney(claim.decision.approvedAmount, claim.currency);
    const denied = claim.decision.outcome === "DENIED";
    return (
      <Alert variant={denied ? "warning" : "success"}>
        <AlertTitle>
          {denied
            ? `Our team denied the claim: ${side === "renter" ? "you owe" : `${claim.renterName} owes`} nothing`
            : claim.decision.outcome === "APPROVED"
              ? `Our team approved the claim: ${side === "renter" ? "you owe" : `${claim.renterName} owes`} ${owed}`
              : `Our team approved part of the claim: ${side === "renter" ? "you owe" : `${claim.renterName} owes`} ${owed}`}
        </AlertTitle>
        <AlertDescription className="flex flex-col gap-1">
          <p>
            {DECISION_REASON[claim.decision.reason] ?? claim.decision.reason}. Decided{" "}
            {formatClaimMoment(claim.decision.decidedAt)}.
          </p>
          <p className="whitespace-pre-wrap">{claim.decision.note}</p>
          {!denied && <p>{claimStage(claim, side).nextStep}.</p>}
        </AlertDescription>
      </Alert>
    );
  }
  switch (claim.status) {
    case "FILED":
      return side === "host" ? (
        <Alert variant="info">
          <AlertDescription>
            We emailed {claim.renterName} about it: they have until {formatClaimMoment(claim.answerDueAt)} to accept or
            dispute it; without an answer our team decides.
          </AlertDescription>
        </Alert>
      ) : (
        <Alert variant="warning">
          <AlertTitle>
            {claim.hostName} claims {claimed} for damage after your trip
          </AlertTitle>
          <AlertDescription>
            Look at what is claimed and the photos below, then accept or dispute it.
          </AlertDescription>
        </Alert>
      );
    case "IN_REVIEW":
      return (
        <Alert variant="info">
          <AlertTitle>Our team is reviewing the claim</AlertTitle>
          <AlertDescription>
            We look at the photos, both inspections and what you both wrote, and email you both the decision. Add a
            comment below if there is something we should know.
          </AlertDescription>
        </Alert>
      );
    case "ACCEPTED":
      return (
        <Alert variant="success">
          <AlertDescription>
            {side === "renter" ? "You" : claim.renterName} accepted the claim of {claimed}.{" "}
            {claimStage(claim, side).nextStep}.
          </AlertDescription>
        </Alert>
      );
    case "WITHDRAWN":
      return (
        <Alert variant="info">
          <AlertDescription>
            {side === "host" ? "You" : claim.hostName} withdrew the claim
            {claim.withdrawnAt && ` on ${formatClaimMoment(claim.withdrawnAt)}`}. Nothing is owed.
          </AlertDescription>
        </Alert>
      );
    default:
      return null;
  }
}
