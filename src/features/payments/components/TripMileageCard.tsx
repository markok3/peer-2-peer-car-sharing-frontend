"use client";

import { useState } from "react";
import { CircleAlert, CircleCheck, Gauge, Scale } from "lucide-react";
import { Controller } from "react-hook-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { formatMoment, formatMoney } from "@/lib/format";
import { useCheckoutCards } from "../hooks/useCheckoutCards";
import { useMileageCharge } from "../hooks/useMileageCharge";
import { brandName } from "../models/cardBrands";
import type { MileageCharge } from "../models/MileageCharge";
import type { Money } from "../models/Money";
import { CheckoutPaymentCard } from "./CheckoutPaymentCard";

type TripMileageCardProps = {
  bookingId: string;
  /** The renter pays or disputes it; the host sees where it stands. */
  side: "renter" | "host";
};

const money = (value: Money) => formatMoney(value.amount, value.currency);
const km = (value: number) => `${value.toLocaleString("en-GB")} km`;

/**
 * A trip's extra kilometres (extra mileage v1, like Turo's and Getaround's mileage fees): the odometer readings from
 * check-in and check-out, the kilometres over the allowance and what they cost. The renter pays it (unless it was
 * charged automatically) or disputes it once; our team then decides and refunds what was too much. The host sees the
 * same facts and the outcome.
 */
export function TripMileageCard({ bookingId, side }: TripMileageCardProps) {
  const view = useMileageCharge(bookingId);
  if (view.loading) return <Skeleton className="h-40 rounded-xl" />;
  const charge = view.charge;
  if (!charge) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gauge className="size-5 text-primary" aria-hidden="true" />
          Extra kilometres
        </CardTitle>
        <CardDescription>
          {side === "renter"
            ? `The trip went ${km(charge.extraKm)} over its allowance, from the odometer photos at check-in and check-out.`
            : `Your car went ${km(charge.extraKm)} over the allowance, from the odometer photos at check-in and check-out.`}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 text-body-sm">
        <Readings charge={charge} />
        <Status charge={charge} side={side} />
        <DisputeOutcome charge={charge} side={side} />
      </CardContent>
      {side === "renter" && <RenterActions charge={charge} view={view} />}
    </Card>
  );
}

function Readings({ charge }: { charge: MileageCharge }) {
  const rows: [string, string][] = [
    ["Odometer at pick-up", km(charge.pickUpOdometerKm)],
    ["Odometer at return", km(charge.returnOdometerKm)],
    ["Driven", km(charge.drivenKm)],
    ["Included in the trip", km(charge.includedKm)],
  ];
  return (
    <dl className="flex flex-col gap-1 tabular-nums">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4">
          <dt className="text-muted-foreground">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
      <Separator className="my-1" />
      <div className="flex justify-between gap-4">
        <dt className="text-muted-foreground">
          {km(charge.extraKm)} × {money(charge.feePerKm)}
        </dt>
        <dd>{money(charge.amount)}</dd>
      </div>
      {charge.owed.amount !== charge.amount.amount && (
        <div className="flex justify-between gap-4 font-medium">
          <dt>After our team&apos;s decision</dt>
          <dd>{money(charge.owed)}</dd>
        </div>
      )}
    </dl>
  );
}

function Status({ charge, side }: { charge: MileageCharge; side: "renter" | "host" }) {
  const card =
    charge.cardBrand && charge.cardLast4 ? `${brandName(charge.cardBrand)} ending in ${charge.cardLast4}` : "card";
  switch (charge.status) {
    case "PAID":
      return (
        <Alert variant="success">
          <CircleCheck />
          <AlertTitle>
            {side === "renter" ? `You paid ${money(charge.paid)}` : `The renter paid ${money(charge.paid)}`}
          </AlertTitle>
          <AlertDescription>
            {side === "renter"
              ? `${charge.automatic ? "Charged to" : "With"} your ${card}${charge.paidAt ? ` on ${formatMoment(charge.paidAt)}` : ""}${charge.automatic ? ", as you agreed at checkout" : ""}.`
              : "It's added to your earnings, less the usual platform fee, and paid out like the trip."}
          </AlertDescription>
        </Alert>
      );
    case "WAIVED":
      return (
        <Alert variant="success">
          <CircleCheck />
          <AlertTitle>Nothing to pay</AlertTitle>
          <AlertDescription>Our team cancelled the charge after the renter&apos;s dispute.</AlertDescription>
        </Alert>
      );
    case "PAYING":
    case "PROCESSING":
    case "ACTION_REQUIRED":
      return (
        <Alert variant="info">
          <Spinner />
          <AlertTitle>The bank is processing the payment of {money(charge.due)}</AlertTitle>
          <AlertDescription>We let you know when it&apos;s done.</AlertDescription>
        </Alert>
      );
    default:
      return side === "renter" ? (
        <Alert variant="warning">
          <CircleAlert />
          <AlertTitle>{money(charge.due)} to pay</AlertTitle>
          <AlertDescription>
            {charge.lastFailure
              ? `We couldn't charge the card you booked with (${charge.lastFailure}). Please pay below.`
              : "Please pay below, or dispute it if the readings look wrong."}
          </AlertDescription>
        </Alert>
      ) : (
        <Alert variant="info">
          <CircleAlert />
          <AlertTitle>The renter hasn&apos;t paid {money(charge.due)} yet</AlertTitle>
          <AlertDescription>You earn it once they pay.</AlertDescription>
        </Alert>
      );
  }
}

function DisputeOutcome({ charge, side }: { charge: MileageCharge; side: "renter" | "host" }) {
  const dispute = charge.dispute;
  if (!dispute) return null;
  if (dispute.status === "OPEN") {
    return (
      <Alert variant="info">
        <Scale />
        <AlertTitle>{side === "renter" ? "You disputed the charge" : "The renter disputes the charge"}</AlertTitle>
        <AlertDescription className="flex flex-col gap-1">
          <span>&ldquo;{dispute.reason}&rdquo;</span>
          <span>
            Our team compares the odometer photos and decides
            {side === "host" ? ". Until then this amount waits in your earnings." : ". We let you both know."}
          </span>
        </AlertDescription>
      </Alert>
    );
  }
  const refund = charge.refund;
  const title =
    dispute.status === "UPHELD"
      ? "Our team checked the photos: the charge stands"
      : dispute.status === "CANCELLED"
        ? "Our team cancelled the charge"
        : `Our team reduced the charge to ${money(charge.owed)}`;
  return (
    <Alert variant={dispute.status === "UPHELD" ? "info" : "success"}>
      <Scale />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription className="flex flex-col gap-1">
        {dispute.note && <span>{dispute.note}</span>}
        {refund && refund.amount.amount > 0 && (
          <span>
            {refund.status === "SUCCEEDED"
              ? `${money(refund.amount)} went back to the renter's card${refund.refundedAt ? ` on ${formatMoment(refund.refundedAt)}` : ""}.`
              : refund.status === "FAILED"
                ? `The refund of ${money(refund.amount)} didn't go through yet; our team is on it.`
                : `${money(refund.amount)} is on its way back to the renter's card.`}
          </span>
        )}
      </AlertDescription>
    </Alert>
  );
}

function RenterActions({ charge, view }: { charge: MileageCharge; view: ReturnType<typeof useMileageCharge> }) {
  const [disputing, setDisputing] = useState(false);
  const cards = useCheckoutCards();
  const busy = view.step !== "idle";
  const canPay = charge.status === "DUE" && charge.due.amount > 0 && charge.dispute?.status !== "OPEN";
  if (!canPay && !charge.disputable) return null;

  return (
    <CardFooter className="flex flex-col items-stretch gap-4">
      {canPay && !disputing && (
        <>
          <CheckoutPaymentCard
            cards={cards}
            disabled={busy}
            note={`You owe ${money(charge.due)} for ${km(charge.extraKm)} over the allowance. It's charged once, now, and goes to the host.`}
          />
          {view.error && (
            <Alert variant="error">
              <AlertTitle>The payment didn&apos;t go through</AlertTitle>
              <AlertDescription>{view.error}</AlertDescription>
            </Alert>
          )}
          <Button disabled={busy || !cards.chosen} onClick={() => cards.chosen && void view.pay(cards.chosen.id)}>
            {busy && <Spinner />}
            {view.step === "bank" ? "Waiting for your bank" : busy ? "Paying" : `Pay ${money(charge.due)}`}
          </Button>
        </>
      )}
      {charge.disputable && !disputing && (
        <Button variant="outline" onClick={() => setDisputing(true)}>
          <Scale /> Dispute the readings
        </Button>
      )}
      {charge.disputable && disputing && (
        <form className="flex flex-col gap-3" noValidate onSubmit={view.submitDispute}>
          <Controller
            name="reason"
            control={view.dispute.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="mileage-dispute-reason">What&apos;s wrong with the readings?</FieldLabel>
                <Textarea
                  {...field}
                  id="mileage-dispute-reason"
                  rows={4}
                  placeholder="For example: the dashboard photo at return shows 48,210 km, not 48,710 km."
                  aria-invalid={fieldState.invalid}
                />
                <FieldDescription>
                  You can dispute once, until {formatMoment(charge.disputeUntil)}. Our team compares the check-in and
                  check-out photos and decides; anything you paid too much goes back to your card.
                </FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          {view.dispute.formState.errors.root?.message && (
            <Alert variant="error">
              <AlertDescription>{view.dispute.formState.errors.root.message}</AlertDescription>
            </Alert>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setDisputing(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={view.dispute.formState.isSubmitting}>
              {view.dispute.formState.isSubmitting && <Spinner />}
              Send dispute
            </Button>
          </div>
        </form>
      )}
    </CardFooter>
  );
}
