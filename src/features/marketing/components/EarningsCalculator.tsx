"use client";

import Link from "next/link";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { formatPrice } from "@/lib/format";
import { EARNINGS_RELEASE_DAYS, HOST_SHARE_PERCENT, PLATFORM_FEE_PERCENT } from "../data/hostFees";
import { useEarningsCalculator } from "../hooks/useEarningsCalculator";
import { MAX_BOOKED_DAYS } from "../schemas/earningsCalculatorSchema";

/** Host earnings calculator: a daily price and booked days a month in, the host's share out. */
export function EarningsCalculator() {
  const calculator = useEarningsCalculator();
  const { estimate } = calculator;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
      <Card>
        <CardHeader>
          <CardTitle className="text-h4">Your car</CardTitle>
          <CardDescription className="text-body">
            Start with what similar cars near you charge in search. You can change your price at any time once you
            are listed.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={calculator.onSubmit} noValidate>
            <FieldGroup>
              <Controller
                name="dailyPrice"
                control={calculator.form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="calculator-daily-price">Price per day</FieldLabel>
                    <InputGroup>
                      <InputGroupAddon>
                        <InputGroupText>€</InputGroupText>
                      </InputGroupAddon>
                      <InputGroupInput
                        {...field}
                        id="calculator-daily-price"
                        inputMode="numeric"
                        autoComplete="off"
                        aria-invalid={fieldState.invalid}
                      />
                      <InputGroupAddon align="inline-end">
                        <InputGroupText>a day</InputGroupText>
                      </InputGroupAddon>
                    </InputGroup>
                    <FieldDescription>Whole euros, from €10 to €1,000.</FieldDescription>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
              <Controller
                name="bookedDays"
                control={calculator.form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <div className="flex items-baseline justify-between">
                      <FieldLabel htmlFor="calculator-booked-days">Days booked a month</FieldLabel>
                      <span className="text-label text-primary">
                        {calculator.bookedDays} {calculator.bookedDays === 1 ? "day" : "days"}
                      </span>
                    </div>
                    <Slider
                      id="calculator-booked-days"
                      min={1}
                      max={MAX_BOOKED_DAYS}
                      step={1}
                      value={[field.value]}
                      onValueChange={([value]) => field.onChange(value)}
                      aria-invalid={fieldState.invalid}
                      className="py-3"
                    />
                    <div className="flex justify-between text-caption text-muted-foreground" aria-hidden>
                      <span>1 day</span>
                      <span>15 days</span>
                      <span>30 days</span>
                    </div>
                    <FieldDescription>
                      You choose the days your car is available; a weekend car is booked about 8 days a month.
                    </FieldDescription>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            </FieldGroup>
          </form>
        </CardContent>
      </Card>

      <Card aria-live="polite" className="border-primary/30 lg:sticky lg:top-24 lg:self-start">
        <CardHeader>
          <CardDescription className="text-label">You could earn about</CardDescription>
          <CardTitle className="text-display text-primary">
            {estimate ? formatPrice(estimate.monthly) : "–"}
            <span className="text-body-lg font-normal text-muted-foreground"> a month</span>
          </CardTitle>
          <p className="text-body text-muted-foreground">
            {estimate ? `${formatPrice(estimate.yearly)} a year at this pace` : "Enter a valid price to see an estimate"}
          </p>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 text-body">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Trip income</span>
            <span>{estimate ? formatPrice(estimate.tripIncome) : "–"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Platform fee ({PLATFORM_FEE_PERCENT}%)</span>
            <span>{estimate ? `−${formatPrice(estimate.platformFee)}` : "–"}</span>
          </div>
          <Separator />
          <div className="flex justify-between font-semibold">
            <span>You keep ({HOST_SHARE_PERCENT}%)</span>
            <span>{estimate ? formatPrice(estimate.monthly) : "–"}</span>
          </div>
          <p className="text-body-sm text-muted-foreground">
            An estimate, not a promise: what you earn depends on your price, the days you open and demand where your
            car is. Delivery fees you charge are added on top. Each trip&apos;s share is released {EARNINGS_RELEASE_DAYS}{" "}
            days after it ends and paid to your bank account.
          </p>
        </CardContent>
        <CardFooter>
          <Button asChild size="lg" className="w-full">
            <Link href="/list-your-car">Start listing your car</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
