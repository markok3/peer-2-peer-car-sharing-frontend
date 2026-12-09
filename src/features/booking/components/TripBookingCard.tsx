"use client";

import { ArrowRight, Gauge, Hourglass, LogIn, MapPin, ShieldCheck, Truck, Zap } from "lucide-react";
import { Controller } from "react-hook-form";
import { DatePicker } from "@/components/forms/DatePicker";
import { env } from "@/config/env";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import type { AccountKind } from "@/features/auth";
import { formatMoney, formatPrice } from "@/lib/format";
import type { BookableCar } from "../models/BookableCar";
import { useTripBooking } from "../hooks/useTripBooking";

type TripBookingCardProps = {
  car: BookableCar;
  /** Who is looking: a renter can book, a host or a visitor logs in as a renter first. */
  viewer: AccountKind | null;
};

const days = (count: number) => (count === 1 ? "1 day" : `${count} days`);

/**
 * The booking box of a car page (Turo's "Your trip" card): price, instant or request, trip dates (days already
 * taken are greyed out), total, pick-up and distance, and Continue to checkout.
 */
export function TripBookingCard({ car, viewer }: TripBookingCardProps) {
  const booking = useTripBooking(car, viewer);
  const { control } = booking.form;
  const { currency } = car.dailyPrice;

  return (
    <Card className="gap-0 py-0 shadow-md">
      <CardHeader className="gap-1 px-6 pt-6 pb-4">
        <p className="text-h3 tabular-nums">
          {formatPrice(car.dailyPrice.amount, currency)}
          <span className="text-body font-normal text-muted-foreground"> / day</span>
        </p>
        {booking.trip && (
          <p className="text-body-sm text-muted-foreground tabular-nums">
            <span className="font-semibold text-foreground">{formatPrice(booking.trip.total, currency)} total</span>{" "}
            for {days(booking.trip.days)}
          </p>
        )}
        {booking.instant ? (
          <p className="flex items-center gap-1.5 text-body-sm font-medium">
            <Zap className="size-4 fill-current text-highlight" /> Book instantly
          </p>
        ) : (
          <p className="flex items-center gap-1.5 text-body-sm text-muted-foreground">
            <Hourglass className="size-4" /> The host answers requests within 24 hours
          </p>
        )}
      </CardHeader>

      <CardContent className="flex flex-col gap-5 px-6 pb-6">
        <form className="flex flex-col gap-5" noValidate onSubmit={booking.onSubmit}>
          <FieldSet>
            <FieldLegend>Your trip</FieldLegend>
            <FieldGroup className="gap-4">
              <Controller
                name="startDate"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="trip-start">Trip start</FieldLabel>
                    <DatePicker
                      id="trip-start"
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      startMonth={booking.calendar.startMonth}
                      endMonth={booking.calendar.endMonth}
                      disabledDays={booking.calendar.startDisabled}
                      invalid={fieldState.invalid}
                    />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
              <Controller
                name="endDate"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="trip-end">Trip end</FieldLabel>
                    <DatePicker
                      id="trip-end"
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      startMonth={booking.calendar.startMonth}
                      endMonth={booking.calendar.endMonth}
                      disabledDays={booking.calendar.endDisabled}
                      invalid={fieldState.invalid}
                    />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            </FieldGroup>
            <FieldDescription>
              Trips of {car.minTripDays === car.maxTripDays ? days(car.minTripDays) : `${car.minTripDays} to ${days(car.maxTripDays)}`}.
              {env.sameDayBooking ? " Same-day booking is on for testing." : ` Book at least ${car.advanceNoticeLabel} ahead.`}
            </FieldDescription>
          </FieldSet>

          {booking.canBook ? (
            <Button type="submit" size="lg" className="w-full" disabled={booking.busy}>
              {booking.busy && <Spinner />} Continue <ArrowRight />
            </Button>
          ) : (
            <div className="flex flex-col gap-2">
              {/* A plain link, not <Link>: the login route starts the Keycloak login and must not be prefetched.
                  It comes back to checkout with the chosen dates. */}
              <Button asChild size="lg" className="w-full">
                <a href={booking.loginHref}>
                  <LogIn /> Log in to book
                </a>
              </Button>
              {booking.loggedInAsHost && (
                <p className="text-caption text-muted-foreground">
                  You are logged in as a host. Cars are booked with a renter account.
                </p>
              )}
            </div>
          )}
        </form>

        <Separator />

        <dl className="flex flex-col gap-4 text-body-sm">
          <div className="flex gap-3">
            <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div>
              <dt className="font-medium">Pickup and return location</dt>
              <dd className="text-muted-foreground">{car.city}</dd>
            </div>
          </div>
          {deliveryText(car) && (
            <div className="flex gap-3">
              <Truck className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div>
                <dt className="font-medium">Delivery available</dt>
                <dd className="text-muted-foreground">{deliveryText(car)}. Choose it at checkout.</dd>
              </div>
            </div>
          )}
          {car.securityDeposit && (
            <div className="flex gap-3">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div>
                <dt className="font-medium">
                  Security deposit: {formatPrice(car.securityDeposit.amount, car.securityDeposit.currency)}
                </dt>
                <dd className="text-muted-foreground">
                  Held on your card, not charged. Released 24 hours after the trip unless the host reports damage.
                </dd>
              </div>
            </div>
          )}
          <div className="flex gap-3">
            <Gauge className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div>
              <dt className="font-medium">Distance included</dt>
              <dd className="text-muted-foreground">
                {car.dailyMileageLimit === null
                  ? "Unlimited kilometres"
                  : booking.includedKm !== null
                    ? `${booking.includedKm.toLocaleString("en-GB")} km for this trip (${car.dailyMileageLimit} km a day)`
                    : `${car.dailyMileageLimit} km a day`}
                {car.dailyMileageLimit !== null && car.extraKmFee && (
                  <>
                    . Then {formatMoney(car.extraKmFee.amount, car.extraKmFee.currency)} per extra km, charged after the
                    trip from the odometer readings.
                  </>
                )}
              </dd>
            </div>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}

/** "To your address (up to 15 km) or Skopje International Airport", or null when the host doesn't deliver. */
function deliveryText({ delivery }: BookableCar): string | null {
  const places = [
    ...(delivery.address ? [`to your address (up to ${delivery.address.radiusKm} km)`] : []),
    ...delivery.airports.map((airport) => `to ${airport.name}`),
  ];
  if (places.length === 0) return null;
  const text = places.length === 1 ? places[0] : `${places.slice(0, -1).join(", ")} or ${places.at(-1)}`;
  return text.charAt(0).toUpperCase() + text.slice(1);
}
