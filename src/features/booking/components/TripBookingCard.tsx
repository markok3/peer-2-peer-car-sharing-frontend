"use client";

import { CalendarCheck, Gauge, LogIn, MapPin } from "lucide-react";
import { Controller } from "react-hook-form";
import { DatePicker } from "@/components/forms/DatePicker";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import type { AccountKind } from "@/features/auth";
import { formatPrice } from "@/lib/format";
import type { BookableCar } from "../models/BookableCar";
import { formatTripDate } from "../models/tripDates";
import { useTripBooking } from "../hooks/useTripBooking";

type TripBookingCardProps = {
  car: BookableCar;
  /** Who is looking: a renter can book, a host or a visitor logs in as a renter first. */
  viewer: AccountKind | null;
};

const days = (count: number) => (count === 1 ? "1 day" : `${count} days`);

/** The booking box of a car page (Turo's "Your trip" card): price, trip dates, total, pick-up and distance, Book. */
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
      </CardHeader>

      <CardContent className="flex flex-col gap-5 px-6 pb-6">
        {booking.booked ? (
          <Alert variant="success">
            <CalendarCheck />
            <AlertTitle>You booked this car</AlertTitle>
            <AlertDescription className="flex flex-col items-start gap-3">
              <span>
                {formatTripDate(booking.booked.startDate)} to {formatTripDate(booking.booked.endDate)},{" "}
                {days(booking.booked.days)}:{" "}
                {formatPrice(booking.booked.totalPriceAmount, booking.booked.totalPriceCurrency)} in total. The
                booking is confirmed.
              </span>
              <Button variant="outline" size="sm" onClick={booking.bookOtherDates}>
                Book other dates
              </Button>
            </AlertDescription>
          </Alert>
        ) : (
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
                        disabledDays={{ before: booking.calendar.earliestStart }}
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
                        disabledDays={{ before: booking.calendar.earliestStart }}
                        invalid={fieldState.invalid}
                      />
                      <FieldError errors={[fieldState.error]} />
                    </Field>
                  )}
                />
              </FieldGroup>
              <FieldDescription>
                Trips of {car.minTripDays === car.maxTripDays ? days(car.minTripDays) : `${car.minTripDays} to ${days(car.maxTripDays)}`}.
                Book at least {car.advanceNoticeLabel} ahead.
              </FieldDescription>
            </FieldSet>

            {booking.errorMessage && (
              <Alert variant="error">
                <AlertDescription>{booking.errorMessage}</AlertDescription>
              </Alert>
            )}

            {booking.canBook ? (
              <Button type="submit" size="lg" className="w-full" disabled={booking.busy}>
                {booking.busy && <Spinner />} Book this car
              </Button>
            ) : (
              <div className="flex flex-col gap-2">
                {/* A plain link, not <Link>: the login route starts the Keycloak login and must not be prefetched. */}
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
        )}

        <Separator />

        <dl className="flex flex-col gap-4 text-body-sm">
          <div className="flex gap-3">
            <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div>
              <dt className="font-medium">Pickup and return location</dt>
              <dd className="text-muted-foreground">{car.city}</dd>
            </div>
          </div>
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
              </dd>
            </div>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
