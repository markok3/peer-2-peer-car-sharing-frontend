"use client";

import { CreditCard, Lock, Plus, RotateCw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldContent, FieldDescription, FieldLabel, FieldTitle } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import type { useCheckoutCards } from "../hooks/useCheckoutCards";
import { AddCardDialog } from "./AddCardDialog";
import { PaymentsUnavailable } from "./PaymentsUnavailable";

export type CheckoutCards = ReturnType<typeof useCheckoutCards>;

type CheckoutPaymentCardProps = {
  cards: CheckoutCards;
  /** While paying or booking, the card can't be changed. */
  disabled?: boolean;
  /** "You'll be charged now" or "We hold ..., charged only if the host accepts". */
  note: string;
};

/**
 * Checkout's "Pay with" (Turo's and Airbnb's payment section): the renter's saved cards to choose from, and "Add card"
 * with the payment provider's fields in a dialog. No card number ever reaches this page: only brand and last 4.
 */
export function CheckoutPaymentCard({ cards, disabled, note }: CheckoutPaymentCardProps) {
  if (cards.state === "idle" || cards.state === "loading") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Pay with</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </CardContent>
      </Card>
    );
  }
  if (cards.state === "unavailable") {
    return (
      <PaymentsUnavailable
        title="Payments aren't switched on yet"
        description="Booking needs a card payment, which isn't available here yet."
      />
    );
  }
  if (cards.state === "error") {
    return (
      <Alert variant="error">
        <AlertTitle>Your cards could not be loaded</AlertTitle>
        <AlertDescription className="flex flex-col items-start gap-3">
          {cards.error}
          <Button variant="outline" size="sm" onClick={cards.reload}>
            <RotateCw /> Try again
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="size-5 text-muted-foreground" /> Pay with
        </CardTitle>
        <CardDescription>{note}</CardDescription>
        {cards.methods.length > 0 && (
          <CardAction>
            <Button variant="outline" disabled={disabled} onClick={() => cards.setAdding(true)}>
              <Plus /> Add card
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {cards.methods.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CreditCard />
              </EmptyMedia>
              <EmptyTitle>Add a card to book</EmptyTitle>
              <EmptyDescription>We save it for your next trips too. You can remove it at any time.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button disabled={disabled} onClick={() => cards.setAdding(true)}>
                <Plus /> Add card
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <RadioGroup
            value={cards.chosen?.id ?? ""}
            onValueChange={cards.choose}
            disabled={disabled}
            aria-label="Card to pay with"
          >
            {cards.methods.map((method) => (
              <FieldLabel key={method.id} htmlFor={`pay-with-${method.id}`}>
                <Field orientation="horizontal" data-disabled={method.expired || disabled || undefined}>
                  <FieldContent>
                    <FieldTitle>
                      {method.label}
                      {method.isDefault && <Badge variant="secondary">Default</Badge>}
                      {method.expired && <Badge variant="destructive">Expired</Badge>}
                    </FieldTitle>
                    <FieldDescription>
                      Expires {method.expiry}
                      {method.holderName && ` · ${method.holderName}`}
                    </FieldDescription>
                  </FieldContent>
                  <RadioGroupItem value={method.id} id={`pay-with-${method.id}`} disabled={method.expired} />
                </Field>
              </FieldLabel>
            ))}
          </RadioGroup>
        )}
        <p className="flex items-start gap-2 text-caption text-muted-foreground">
          <Lock className="mt-0.5 size-3.5 shrink-0" />
          Card details are handled by our payment provider and never stored by us.
        </p>
      </CardContent>
      <AddCardDialog open={cards.adding} onOpenChange={cards.setAdding} />
    </Card>
  );
}
