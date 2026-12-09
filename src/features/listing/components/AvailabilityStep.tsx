"use client";

import { Controller } from "react-hook-form";
import { Zap } from "lucide-react";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { WizardActions } from "@/components/wizard/WizardActions";
import { WizardStepHeader } from "@/components/wizard/WizardStepHeader";
import { useAvailabilityStep } from "../hooks/useListingSteps";
import { MileageFields } from "./MileageFields";
import { advanceNoticeLabels, type AdvanceNotice } from "../models/ListingEnums";
import type { ListingStepProps } from "../models/ListingStepProps";
import { StepError } from "./StepError";

const MIN_TRIP_OPTIONS = [1, 2, 3, 5, 7];
const MAX_TRIP_OPTIONS = [3, 5, 7, 14, 30, 60, 90];
/**
 * Renters can only pay in euros for now (Payments' settlement currency), so a car priced in anything else could be
 * listed but never booked. A listing saved earlier in another currency keeps it in the list until the host changes it.
 */
const CURRENCIES = ["EUR"];

const days = (count: number) => (count === 1 ? "1 day" : `${count} days`);

/**
 * Step "Car availability": how renters book, notice before a trip, shortest and longest trip, the daily price and the
 * kilometres included (extra mileage v1).
 */
export function AvailabilityStep({ eyebrow, onBack, onContinue }: ListingStepProps) {
  const step = useAvailabilityStep(onContinue);
  const { control } = step.form;
  return (
    <form className="space-y-10" noValidate onSubmit={step.onSubmit}>
      <WizardStepHeader
        eyebrow={eyebrow}
        title="When is your car available?"
        description="Set how much notice you need and how long trips can be. You can block dates on your calendar later."
      />
      <Controller
        name="bookingMode"
        control={control}
        render={({ field, fieldState }) => (
          <FieldSet data-invalid={fieldState.invalid}>
            <FieldLegend>How renters book</FieldLegend>
            <FieldDescription>You can change this at any time.</FieldDescription>
            <RadioGroup
              name={field.name}
              className="grid gap-3 sm:grid-cols-2"
              value={field.value}
              onValueChange={field.onChange}
              aria-invalid={fieldState.invalid}
            >
              <FieldLabel htmlFor="booking-instant">
                <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                  <FieldContent>
                    <FieldTitle>
                      <Zap className="size-4 text-highlight" aria-hidden="true" />
                      Book instantly (recommended)
                    </FieldTitle>
                    <FieldDescription>Trips that fit your availability are confirmed at once.</FieldDescription>
                  </FieldContent>
                  <RadioGroupItem id="booking-instant" value="INSTANT" aria-invalid={fieldState.invalid} />
                </Field>
              </FieldLabel>
              <FieldLabel htmlFor="booking-request">
                <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                  <FieldContent>
                    <FieldTitle>I review each request</FieldTitle>
                    <FieldDescription>You accept or decline every trip within 24 hours.</FieldDescription>
                  </FieldContent>
                  <RadioGroupItem id="booking-request" value="REQUEST" aria-invalid={fieldState.invalid} />
                </Field>
              </FieldLabel>
            </RadioGroup>
            <FieldError errors={[fieldState.error]} />
          </FieldSet>
        )}
      />
      <FieldSet>
        <FieldLegend>Trip preferences</FieldLegend>
        <FieldGroup className="grid gap-6 sm:grid-cols-3">
          <Controller
            name="advanceNotice"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="advance-notice">Advance notice</FieldLabel>
                <Select name={field.name} value={field.value} onValueChange={(value) => field.onChange(value as AdvanceNotice)}>
                  <SelectTrigger id="advance-notice" ref={field.ref} className="w-full" aria-invalid={fieldState.invalid}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(advanceNoticeLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldDescription>How soon before a trip starts it can be booked.</FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            name="minTripDays"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="min-trip">Shortest trip</FieldLabel>
                <Select name={field.name} value={String(field.value)} onValueChange={(value) => field.onChange(Number(value))}>
                  <SelectTrigger id="min-trip" ref={field.ref} className="w-full" aria-invalid={fieldState.invalid}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MIN_TRIP_OPTIONS.map((count) => (
                      <SelectItem key={count} value={String(count)}>
                        {days(count)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            name="maxTripDays"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="max-trip">Longest trip</FieldLabel>
                <Select name={field.name} value={String(field.value)} onValueChange={(value) => field.onChange(Number(value))}>
                  <SelectTrigger id="max-trip" ref={field.ref} className="w-full" aria-invalid={fieldState.invalid}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MAX_TRIP_OPTIONS.map((count) => (
                      <SelectItem key={count} value={String(count)}>
                        {days(count)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        </FieldGroup>
      </FieldSet>
      <FieldSet>
        <FieldLegend>Daily price</FieldLegend>
        <FieldGroup className="grid gap-6 sm:grid-cols-[2fr_1fr]">
          <Controller
            name="price"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="daily-price">Price per day</FieldLabel>
                <InputGroup>
                  <InputGroupInput
                    {...field}
                    id="daily-price"
                    inputMode="decimal"
                    placeholder="35"
                    aria-invalid={fieldState.invalid}
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupText>/ day</InputGroupText>
                  </InputGroupAddon>
                </InputGroup>
                <FieldDescription>Similar cars nearby often rent for 25 to 60 EUR a day.</FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            name="currency"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="currency">Currency</FieldLabel>
                <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="currency" ref={field.ref} className="w-full" aria-invalid={fieldState.invalid}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[...new Set([...CURRENCIES, field.value])].map((currency) => (
                      <SelectItem key={currency} value={currency}>
                        {currency}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldDescription>Renters pay in euros for now.</FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        </FieldGroup>
      </FieldSet>
      <FieldSet>
        <FieldLegend>Distance</FieldLegend>
        <FieldDescription>
          With a limit, renters see the kilometres included before they book and pay for any extra after the trip,
          from the odometer photos at check-in and check-out.
        </FieldDescription>
        <MileageFields control={control} currency={step.currency} />
      </FieldSet>
      <StepError message={step.error?.message} />
      <WizardActions onBack={onBack} busy={step.busy} />
    </form>
  );
}
