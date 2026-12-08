"use client";

import { CircleCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useCheckoutCards } from "../hooks/useCheckoutCards";
import { useClaimCharge } from "../hooks/useClaimCharge";
import { CheckoutPaymentCard } from "./CheckoutPaymentCard";

type ClaimPaymentCardProps = {
  claimId: string;
  /** Called once the claim is paid, so the page shows the claim as paid. */
  onPaid?: () => void;
};

const money = (amount: number, currency: string) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency }).format(amount);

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
  const owed = money(charge.amount.amount, charge.amount.currency);

  if (charge.status === "PAID") {
    return (
      <Alert variant="success">
        <CircleCheck />
        <AlertTitle>You paid {owed}</AlertTitle>
        <AlertDescription>
          {charge.cardBrand && charge.cardLast4 && `With your ${charge.cardBrand} ending in ${charge.cardLast4}. `}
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
      <CheckoutPaymentCard
        cards={cards}
        disabled={busy}
        note={`You owe ${owed} for this claim. It's charged once, now, and goes to the host.`}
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
