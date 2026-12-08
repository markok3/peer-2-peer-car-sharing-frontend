"use client";

import { CircleAlert, CircleCheck, Clock } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useCheckoutCards } from "../hooks/useCheckoutCards";
import { useClaimCharge } from "../hooks/useClaimCharge";
import type { ClaimCharge } from "../models/ClaimCharge";
import { CheckoutPaymentCard } from "./CheckoutPaymentCard";

type ClaimPaymentCardProps = {
  claimId: string;
  /** Called once the claim is paid, so the page shows the claim as paid. */
  onPaid?: () => void;
};

const money = (amount: number, currency: string) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency }).format(amount);

const moment = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));

/**
 * Claims v3: when it must be paid and what happens otherwise (like Turo's and Airbnb's collection of an unpaid
 * claim): overdue blocks new trips, the card the renter booked with is charged when they agreed at checkout, and the
 * last automatic charge's failure, if any.
 */
function CollectionNotice({ charge }: { charge: ClaimCharge }) {
  const automatic = charge.nextAutomaticChargeAt
    ? `We'll charge the card you booked with on ${moment(charge.nextAutomaticChargeAt)}, as you agreed at checkout.`
    : null;
  if (charge.overdue) {
    return (
      <Alert variant="warning">
        <CircleAlert />
        <AlertTitle>Overdue: you can&apos;t book new trips until it&apos;s paid</AlertTitle>
        <AlertDescription className="flex flex-col gap-1">
          <span>It was due on {moment(charge.payBy)}.</span>
          {automatic && <span>{automatic}</span>}
          {charge.autoAttempts > 0 && charge.lastFailure && (
            <span>The last automatic charge didn&apos;t go through: {charge.lastFailure}</span>
          )}
        </AlertDescription>
      </Alert>
    );
  }
  return (
    <Alert variant="info">
      <Clock />
      <AlertTitle>Pay by {moment(charge.payBy)}</AlertTitle>
      <AlertDescription>{automatic ?? "After that you can't book new trips until it's paid."}</AlertDescription>
    </Alert>
  );
}

/**
 * Paying what the renter owes for a damage claim (claims v2), like Airbnb's Resolution Center: the renter picks a
 * saved card (or adds one) and pays; the bank may ask to confirm (3-D Secure). The host gets the money with their
 * next payout.
 */
export function ClaimPaymentCard({ claimId, onPaid }: ClaimPaymentCardProps) {
  const payment = useClaimCharge(claimId, onPaid);
  const cards = useCheckoutCards();
  const busy = payment.step !== "idle";

  if (payment.loading) {
    return <Skeleton className="h-48 rounded-xl" />;
  }
  const charge = payment.charge;
  if (!charge) return null;
  const owed = money(charge.due.amount, charge.due.currency);
  const fromDeposit =
    charge.fromDeposit.amount > 0 ? money(charge.fromDeposit.amount, charge.fromDeposit.currency) : null;

  if (charge.status === "PAID") {
    return (
      <Alert variant="success">
        <CircleCheck />
        <AlertTitle>
          {charge.due.amount > 0 ? `You paid ${owed}` : `Your security deposit paid ${fromDeposit ?? owed}`}
        </AlertTitle>
        <AlertDescription>
          {charge.due.amount > 0 &&
            charge.cardBrand &&
            charge.cardLast4 &&
            `With your ${charge.cardBrand} ending in ${charge.cardLast4}. `}
          {charge.due.amount > 0 && fromDeposit && `Your security deposit paid the other ${fromDeposit}. `}
          The claim is settled.
        </AlertDescription>
      </Alert>
    );
  }
  if (charge.status === "PROCESSING" || charge.status === "PAYING") {
    return (
      <Alert variant="info">
        <Spinner />
        <AlertTitle>Your bank is processing the payment of {owed}</AlertTitle>
        <AlertDescription className="flex flex-col items-start gap-3">
          We let you know when it&apos;s done.
          <Button variant="outline" size="sm" onClick={() => void payment.reload()}>
            Check again
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <CollectionNotice charge={charge} />
      <CheckoutPaymentCard
        cards={cards}
        disabled={busy}
        note={
          fromDeposit
            ? `Your security deposit paid ${fromDeposit} of this claim; you owe the other ${owed}. It's charged once, now, and goes to the host.`
            : `You owe ${owed} for this claim. It's charged once, now, and goes to the host.`
        }
      />
      <Card>
        <CardHeader>
          <CardTitle>Pay {owed}</CardTitle>
          <CardDescription>
            {cards.chosen ? `With ${cards.chosen.label}.` : "Choose or add a card above."} Your bank may ask you to
            confirm.
          </CardDescription>
        </CardHeader>
        {payment.error && (
          <CardContent>
            <Alert variant="error">
              <AlertTitle>The payment didn&apos;t go through</AlertTitle>
              <AlertDescription>{payment.error}</AlertDescription>
            </Alert>
          </CardContent>
        )}
        <CardFooter>
          <Button
            className="w-full sm:w-auto"
            disabled={busy || !cards.chosen}
            onClick={() => cards.chosen && void payment.pay(cards.chosen.id)}
          >
            {busy && <Spinner />}
            {payment.step === "bank" ? "Waiting for your bank" : busy ? "Paying" : `Pay ${owed}`}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
