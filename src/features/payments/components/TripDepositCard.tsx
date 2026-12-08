"use client";

import Link from "next/link";
import { CircleAlert, CircleCheck, Clock, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { formatMoment, formatMoney } from "@/lib/format";
import { useCheckoutCards } from "../hooks/useCheckoutCards";
import { useTripDeposit } from "../hooks/useTripDeposit";
import { brandName } from "../models/cardBrands";
import type { Money } from "../models/Money";
import type { SecurityDeposit } from "../models/SecurityDeposit";
import { CheckoutPaymentCard } from "./CheckoutPaymentCard";

type TripDepositCardProps = {
  bookingId: string;
  /** The renter holds and renews it; the host only sees where it stands. */
  side: "renter" | "host";
};

const money = (value: Money) => formatMoney(value.amount, value.currency);

const card = (deposit: SecurityDeposit) =>
  deposit.cardBrand && deposit.cardLast4
    ? `your ${brandName(deposit.cardBrand)} ending in ${deposit.cardLast4}`
    : "your card";

/**
 * A trip's security deposit (security deposit v1, like Turo's and Getaround's): a hold on the renter's card, not a
 * charge, from the pick-up day until 24 hours after the return. A damage claim filed by then keeps it and is paid from
 * it first. Shown only when the car asks for a deposit.
 */
export function TripDepositCard({ bookingId, side }: TripDepositCardProps) {
  const view = useTripDeposit(bookingId);
  if (view.loading) return <Skeleton className="h-32 rounded-xl" />;
  const deposit = view.deposit;
  if (!deposit) return null;
  return side === "renter" ? <RenterDeposit deposit={deposit} view={view} /> : <HostDeposit deposit={deposit} />;
}

/** What happened to the deposit once the trip is over, in the renter's or the host's words. */
function outcome(deposit: SecurityDeposit, side: "renter" | "host") {
  const amount = money(deposit.amount);
  const claimLink =
    deposit.claimId && (side === "renter" ? `/claims/${deposit.claimId}` : `/host/claims/${deposit.claimId}`);
  switch (deposit.status) {
    case "CAPTURING":
    case "CHARGED":
      return {
        variant: "warning" as const,
        title: `${money(deposit.captured.amount > 0 ? deposit.captured : deposit.amount)} taken for the damage claim`,
        text:
          side === "renter"
            ? "It pays the claim once it's settled; anything the claim doesn't need goes back to your card."
            : "It pays your claim once it's settled, before the renter is asked for anything more.",
        claimLink,
      };
    case "APPLIED":
      return {
        variant: "info" as const,
        title: `${money(deposit.applied)} of the deposit paid the damage claim`,
        text:
          deposit.refunded.amount > 0
            ? side === "renter"
              ? `${money(deposit.refunded)} went back to your card.`
              : `The renter got the other ${money(deposit.refunded)} back.`
            : side === "renter"
              ? "Your bank released the rest of the hold."
              : "It's in your balance and goes out with your payouts.",
        claimLink,
      };
    case "RELEASED":
      return {
        variant: "success" as const,
        title: side === "renter" ? `Your ${amount} deposit is released` : `The ${amount} deposit is released`,
        text:
          deposit.refunded.amount > 0
            ? `${money(deposit.refunded)} went back to the renter's card.`
            : "Nothing was charged.",
        claimLink: null,
      };
    case "LAPSED":
      return {
        variant: "default" as const,
        title: "The hold ran out",
        text: "The bank let the hold go before it could be used. A damage claim is paid by card in the Resolution centre.",
        claimLink,
      };
    case "CANCELLED":
      return {
        variant: "default" as const,
        title: "No deposit held",
        text: "The booking was cancelled before the hold was needed.",
        claimLink: null,
      };
    default:
      return null;
  }
}

function Outcome({ deposit, side }: { deposit: SecurityDeposit; side: "renter" | "host" }) {
  const result = outcome(deposit, side);
  if (!result) return null;
  return (
    <Alert variant={result.variant}>
      <ShieldCheck />
      <AlertTitle>{result.title}</AlertTitle>
      <AlertDescription className="flex flex-col items-start gap-2">
        <span>{result.text}</span>
        {result.claimLink && (
          <Button asChild variant="outline" size="sm">
            <Link href={result.claimLink}>See the claim</Link>
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}

/** The release, or the claim that keeps it, once the trip has ended. */
function heldNote(deposit: SecurityDeposit, side: "renter" | "host") {
  if (deposit.claimId) {
    return side === "renter"
      ? "The host filed a damage claim, so it stays on hold until the claim is settled. It pays the claim first."
      : "Kept for your damage claim: it pays the claim first once it's settled.";
  }
  if (deposit.releaseAt) {
    return side === "renter"
      ? `We release it on ${formatMoment(deposit.releaseAt)} unless the host reports damage by then.`
      : `Released on ${formatMoment(deposit.releaseAt)} unless you file a damage claim by then.`;
  }
  return side === "renter"
    ? "Nothing is charged. We release it 24 hours after you return the car, unless the host reports damage."
    : "Released 24 hours after the return, unless you file a damage claim by then.";
}

function RenterDeposit({ deposit, view }: { deposit: SecurityDeposit; view: ReturnType<typeof useTripDeposit> }) {
  const amount = money(deposit.amount);
  const finished = outcome(deposit, "renter");
  if (finished) return <Outcome deposit={deposit} side="renter" />;
  const held = deposit.status === "HELD";
  if (held && !deposit.renewalNeeded) {
    return (
      <Alert variant="success">
        <CircleCheck />
        <AlertTitle>
          {amount} deposit on hold on {card(deposit)}
        </AlertTitle>
        <AlertDescription>{heldNote(deposit, "renter")}</AlertDescription>
      </Alert>
    );
  }
  const notYet = deposit.status === "AWAITING_HOLD" && new Date(deposit.holdFrom) > new Date();
  if (notYet) {
    return (
      <Alert variant="info">
        <Clock />
        <AlertTitle>{amount} security deposit</AlertTitle>
        <AlertDescription>
          You put it on hold on your card from {formatMoment(deposit.holdFrom)}, before you start the trip. Nothing is
          charged; we release it 24 hours after you return the car unless the host reports damage.
        </AlertDescription>
      </Alert>
    );
  }
  return <HoldForm deposit={deposit} view={view} />;
}

/** Holding the deposit before the trip starts, or renewing a hold that runs out before the deposit is released. */
function HoldForm({ deposit, view }: { deposit: SecurityDeposit; view: ReturnType<typeof useTripDeposit> }) {
  const cards = useCheckoutCards();
  const amount = money(deposit.amount);
  const renewing = deposit.status === "HELD";
  const busy = view.step !== "idle";
  return (
    <div className="flex flex-col gap-4">
      {renewing ? (
        <Alert variant="warning">
          <CircleAlert />
          <AlertTitle>Renew your deposit hold</AlertTitle>
          <AlertDescription>
            Card holds only last a few days and this one runs out
            {deposit.holdExpiresAt ? ` on ${formatMoment(deposit.holdExpiresAt)}` : " soon"}, before we can release it.
            Renew it with a card below.
          </AlertDescription>
        </Alert>
      ) : (
        <Alert variant="primary">
          <ShieldCheck />
          <AlertTitle>Hold the {amount} security deposit to start your trip</AlertTitle>
          <AlertDescription>
            It&apos;s a hold on your card, not a charge. We release it 24 hours after you return the car, unless the
            host reports damage by then: then it pays the damage claim first.
          </AlertDescription>
        </Alert>
      )}
      <CheckoutPaymentCard
        cards={cards}
        disabled={busy}
        note={`We hold ${amount} on this card. Your bank shows it as pending and lets it go when we release it.`}
      />
      <Card>
        <CardHeader>
          <CardTitle>{renewing ? `Renew the ${amount} hold` : `Hold ${amount}`}</CardTitle>
          <CardDescription>
            {cards.chosen ? `On ${cards.chosen.label}.` : "Choose or add a card above."} Your bank may ask you to
            confirm.
          </CardDescription>
        </CardHeader>
        {view.error && (
          <CardContent>
            <Alert variant="error">
              <AlertTitle>The hold didn&apos;t go through</AlertTitle>
              <AlertDescription>{view.error}</AlertDescription>
            </Alert>
          </CardContent>
        )}
        <CardFooter>
          <Button
            className="w-full sm:w-auto"
            disabled={busy || !cards.chosen}
            onClick={() => cards.chosen && void view.hold(cards.chosen.id)}
          >
            {busy && <Spinner />}
            {view.step === "bank"
              ? "Waiting for your bank"
              : busy
                ? "Holding"
                : renewing
                  ? "Renew the hold"
                  : `Hold ${amount}`}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

function HostDeposit({ deposit }: { deposit: SecurityDeposit }) {
  const amount = money(deposit.amount);
  if (outcome(deposit, "host")) return <Outcome deposit={deposit} side="host" />;
  if (deposit.status === "HELD") {
    return (
      <Alert variant="success">
        <ShieldCheck />
        <AlertTitle>{amount} security deposit on hold on the renter&apos;s card</AlertTitle>
        <AlertDescription>
          {deposit.renewalNeeded ? "The hold needs renewing soon; we've asked the renter. " : ""}
          {heldNote(deposit, "host")}
        </AlertDescription>
      </Alert>
    );
  }
  return (
    <Alert variant="info">
      <Clock />
      <AlertTitle>{amount} security deposit</AlertTitle>
      <AlertDescription>
        The renter puts it on hold on their card before they start the trip. They can&apos;t start it without.
      </AlertDescription>
    </Alert>
  );
}
