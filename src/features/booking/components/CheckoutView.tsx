"use client";

import Link from "next/link";
import { Controller } from "react-hook-form";
import { CalendarDays, Hourglass, MapPin, Zap } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldError, FieldLabel } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { CheckoutPaymentCard } from "@/features/payments";
import { LicenseCheckCard } from "@/features/renters";
import { formatFee, formatMoney, formatPrice } from "@/lib/format";
import { useCheckout } from "../hooks/useCheckout";
import { CarThumbnail } from "./CarThumbnail";
import { CheckoutDeliveryCard } from "./CheckoutDeliveryCard";
import type { BookableCar } from "../models/BookableCar";
import { checkoutHref } from "../models/checkout";
import { ADDRESS, PICKUP } from "../schemas/deliveryChoiceSchema";
import { formatLongTripDate } from "../models/tripDates";

type CheckoutViewProps = {
  car: BookableCar;
  /** Pick-up day and return day, yyyy-MM-dd. */
  startDate: string;
  endDate: string;
};

const daysLabel = (count: number) => (count === 1 ? "1 day" : `${count} days`);

/**
 * Checkout (Turo's and Airbnb's "Confirm and pay"): the trip, the driver's license and the card to pay with on the
 * left, the price summary with the one primary action on the right. Instant cars are booked and charged at once;
 * request cars hold the price on the card and send a request the host answers within 24 hours.
 */
export function CheckoutView({ car, startDate, endDate }: CheckoutViewProps) {
  const checkout = useCheckout(car, startDate, endDate);
  const { currency } = car.dailyPrice;
  const total = formatFee(checkout.total, currency);
  const { delivery } = checkout;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_24rem] lg:items-start">
      <div className="flex flex-col gap-6">
        <h1 className="text-h2">{checkout.instant ? "Confirm your trip" : "Request to book"}</h1>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="size-5 text-muted-foreground" /> Your trip
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-body-sm">
            <div className="flex flex-col gap-1">
              <span className="font-medium">
                {formatLongTripDate(startDate)} to {formatLongTripDate(endDate)}
              </span>
              <span className="text-muted-foreground">
                Pick up on {formatLongTripDate(startDate)}, return on {formatLongTripDate(endDate)}.
              </span>
            </div>
            {!delivery.offered && (
              <div className="flex gap-2 text-muted-foreground">
                <MapPin className="mt-0.5 size-4 shrink-0" />
                <span>{car.city}. You get the exact pick-up address once the trip is confirmed.</span>
              </div>
            )}
            {checkout.datesProblem && (
              <Alert variant="error">
                <AlertTitle>These dates don&apos;t work</AlertTitle>
                <AlertDescription className="flex flex-col items-start gap-2">
                  <span>{checkout.datesProblem}</span>
                  <Button asChild variant="outline" size="sm">
                    <Link href={checkout.carHref}>Choose other dates</Link>
                  </Button>
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {delivery.offered && (
          <CheckoutDeliveryCard
            delivery={delivery}
            city={car.city}
            currency={currency}
            days={checkout.days}
            disabled={checkout.saving}
          />
        )}

        <LicenseCheckCard returnPath={checkoutHref(car.listingId, startDate, endDate)} />

        <CheckoutPaymentCard
          cards={checkout.cards}
          disabled={checkout.saving}
          note={
            checkout.instant
              ? `You're charged ${total} when you book.`
              : `We hold ${total} on your card. You're only charged if the host accepts.`
          }
        />
      </div>

      <Card className="gap-0 py-0 shadow-md lg:sticky lg:top-24">
        <CardHeader className="gap-4 p-6">
          <div className="flex gap-4">
            <CarThumbnail url={car.thumbnailUrl} alt={car.carName} className="w-28" />
            <div className="flex min-w-0 flex-col gap-1">
              <CardTitle className="truncate">{car.carName}</CardTitle>
              <CardDescription>{car.city}</CardDescription>
              {checkout.instant ? (
                <span className="flex items-center gap-1 text-caption font-medium">
                  <Zap className="size-3.5 fill-current text-highlight" /> Book instantly
                </span>
              ) : (
                <span className="flex items-center gap-1 text-caption text-muted-foreground">
                  <Hourglass className="size-3.5" /> Host answers within 24 hours
                </span>
              )}
            </div>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="flex flex-col gap-3 p-6 text-body-sm">
          {checkout.days > 0 && (
            <>
              <div className="flex justify-between gap-4 tabular-nums">
                <span className="text-muted-foreground">
                  {formatPrice(car.dailyPrice.amount, currency)} × {daysLabel(checkout.days)}
                </span>
                <span>{formatPrice(checkout.tripPrice, currency)}</span>
              </div>
              {delivery.method !== PICKUP && (
                <div className="flex justify-between gap-4 tabular-nums">
                  <span className="text-muted-foreground">
                    {delivery.method === ADDRESS ? "Delivery to your address" : `Delivery to ${delivery.chosenAirport?.name ?? "the airport"}`}
                  </span>
                  <span>
                    {delivery.fee === null
                      ? "–"
                      : delivery.fee === 0
                        ? "Free"
                        : formatFee(delivery.fee, currency)}
                  </span>
                </div>
              )}
              <Separator />
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-semibold">Total</span>
                <span className="text-price tabular-nums">{total}</span>
              </div>
              {car.securityDeposit && (
                <div className="flex flex-col gap-1 rounded-lg bg-muted p-3">
                  <div className="flex justify-between gap-4 font-medium tabular-nums">
                    <span>Security deposit</span>
                    <span>{formatPrice(car.securityDeposit.amount, car.securityDeposit.currency)}</span>
                  </div>
                  <p className="text-caption text-muted-foreground">
                    Not part of the total: you hold it on your card before the trip starts. We release it 24 hours
                    after you return the car, unless the host reports damage by then.
                  </p>
                </div>
              )}
            </>
          )}
          {checkout.errorMessage && (
            <Alert variant="error">
              <AlertDescription className="flex flex-col items-start gap-2">
                <span>{checkout.errorMessage}</span>
                {checkout.datesTaken && (
                  <Button asChild variant="outline" size="sm">
                    <Link href={checkout.carHref}>Choose other dates</Link>
                  </Button>
                )}
                {checkout.unpaidClaim && (
                  <Button asChild variant="outline" size="sm">
                    <Link href="/resolution-centre">Pay in the Resolution centre</Link>
                  </Button>
                )}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
        <CardFooter className="flex flex-col items-stretch gap-2 px-6 pb-6">
          <Controller
            name="agreed"
            control={checkout.terms.control}
            render={({ field, fieldState }) => (
              <Field orientation="horizontal" data-invalid={fieldState.invalid} className="items-start pb-2">
                <Checkbox
                  id="checkout-claim-terms"
                  name={field.name}
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                  aria-invalid={fieldState.invalid}
                  className="mt-0.5"
                />
                <FieldContent>
                  <FieldLabel htmlFor="checkout-claim-terms" className="text-caption font-normal text-muted-foreground">
                    {car.securityDeposit
                      ? "You may renew the security deposit hold on this card while my trip needs it, and use it for a damage claim I accept or your team approves. If the deposit doesn't cover the claim and I don't pay the rest within 7 days, you may charge this card for it."
                      : "If I damage the car and accept the host's claim, or your team approves it, and I don't pay it within 7 days, you may charge this card for it."}
                    {car.dailyMileageLimit !== null && car.extraKmFee &&
                      ` When the trip ends you may also charge this card for the kilometres I drive over the trip's allowance, at ${formatMoney(car.extraKmFee.amount, car.extraKmFee.currency)} a km.`}
                  </FieldLabel>
                  <FieldError errors={[fieldState.error]} />
                </FieldContent>
              </Field>
            )}
          />
          <Button size="lg" className="h-12 w-full" disabled={!checkout.canBook} onClick={checkout.book}>
            {checkout.saving && <Spinner />}
            {checkout.progress ?? (checkout.instant ? `Pay ${total} and book` : "Send request")}
          </Button>
          {!checkout.licenseReady && checkout.licenseStatus !== null && (
            <p className="text-center text-caption text-muted-foreground">Verify your driver&apos;s license to book.</p>
          )}
          {checkout.licenseReady && !checkout.cards.chosen && checkout.cards.state === "ready" && (
            <p className="text-center text-caption text-muted-foreground">Add a card to book.</p>
          )}
          {!checkout.instant && (
            <p className="text-center text-caption text-muted-foreground">
              You won&apos;t be charged unless the host accepts. The hold is released otherwise.
            </p>
          )}

        </CardFooter>
      </Card>
    </div>
  );
}
