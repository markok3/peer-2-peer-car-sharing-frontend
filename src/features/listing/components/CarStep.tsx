"use client";

import { Controller } from "react-hook-form";
import { Info, LocateFixed, MapPin, Search, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { WizardActions } from "@/components/wizard/WizardActions";
import { WizardStepHeader } from "@/components/wizard/WizardStepHeader";
import { useCarStep } from "../hooks/useCarStep";
import { odometerLabels, transmissionLabels, type OdometerRange, type TransmissionCode } from "../models/ListingEnums";
import type { ListingStepProps } from "../models/ListingStepProps";
import { CatalogCombobox } from "./CatalogCombobox";
import { StepError } from "./StepError";

/** Step "Your car": where it is and which car it is. The VIN fills in year, make, model and transmission. */
export function CarStep({ eyebrow, onBack, onContinue }: ListingStepProps) {
  const step = useCarStep(onContinue);
  const { control } = step.form;
  return (
    <form className="space-y-10" noValidate onSubmit={step.onSubmit}>
      <WizardStepHeader
        eyebrow={eyebrow}
        title="Tell us about your car"
        description="Cars up to 20 years old, with a clean title and fewer than 200,000 km, can be listed."
      />

      <FieldSet>
        <FieldLegend>Where is your car?</FieldLegend>
        <FieldDescription>Guests pick the car up here. We only show the area until a trip is booked.</FieldDescription>
        <FieldGroup className="grid gap-6 sm:grid-cols-[2fr_1fr]">
          <Controller
            name="address"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="car-address">Street address</FieldLabel>
                <Input {...field} id="car-address" autoComplete="street-address" aria-invalid={fieldState.invalid} />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            name="city"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="car-city">City</FieldLabel>
                <Input {...field} id="car-city" autoComplete="address-level2" aria-invalid={fieldState.invalid} />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        </FieldGroup>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <Button type="button" variant="outline" size="sm" onClick={() => step.locate()} disabled={step.locating}>
            {step.locating ? <Spinner /> : <MapPin />}
            Check address
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={step.useMyLocation} disabled={step.locating}>
            <LocateFixed />
            Use my location
          </Button>
          {step.locationMessage && <span className="text-muted-foreground">{step.locationMessage}</span>}
        </div>
      </FieldSet>

      <FieldSet>
        <FieldLegend>Which car is it?</FieldLegend>
        <Controller
          name="vin"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="car-vin">VIN (vehicle identification number), optional</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  {...field}
                  id="car-vin"
                  className="uppercase"
                  maxLength={17}
                  placeholder="17 characters"
                  aria-invalid={fieldState.invalid}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton type="button" onClick={step.decode} disabled={step.decoding || !step.canDecode}>
                    {step.decoding ? <Spinner /> : <Search />}
                    Look up
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              <FieldDescription>
                On the registration document, or at the bottom of the windscreen on the driver&apos;s side. We use it
                to fill in the details below; you can change them.
              </FieldDescription>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        {step.vinMessage && (
          <Alert variant={step.vinMessage.tone}>
            {step.vinMessage.tone === "info" ? <Info /> : <TriangleAlert />}
            <AlertDescription>{step.vinMessage.text}</AlertDescription>
          </Alert>
        )}
        <FieldGroup className="grid gap-6 sm:grid-cols-3">
          <Controller
            name="year"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="car-year">Year</FieldLabel>
                <Select
                  name={field.name}
                  value={field.value ? String(field.value) : ""}
                  onValueChange={(value) => {
                    field.onChange(Number(value));
                    step.clearModel();
                  }}
                >
                  <SelectTrigger id="car-year" ref={field.ref} className="w-full" aria-invalid={fieldState.invalid}>
                    <SelectValue placeholder="Year" />
                  </SelectTrigger>
                  <SelectContent>
                    {step.catalog.yearOptions.map((year) => (
                      <SelectItem key={year} value={String(year)}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            name="make"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="car-make">Make</FieldLabel>
                <CatalogCombobox
                  id="car-make"
                  value={field.value ?? ""}
                  options={step.catalog.makes}
                  onChange={(value) => {
                    field.onChange(value);
                    step.clearModel();
                  }}
                  placeholder="Make"
                  disabled={!step.year}
                  invalid={fieldState.invalid}
                />
                {!step.year && <FieldDescription>Choose the year first.</FieldDescription>}
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            name="model"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="car-model">Model</FieldLabel>
                <CatalogCombobox
                  id="car-model"
                  value={field.value ?? ""}
                  options={step.catalog.models}
                  onChange={field.onChange}
                  placeholder="Model"
                  disabled={!step.make}
                  loading={step.catalog.loadingModels}
                  invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        </FieldGroup>
        <FieldGroup className="grid gap-6 sm:grid-cols-2">
          <Controller
            name="transmission"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="car-transmission">Transmission</FieldLabel>
                <Select
                  name={field.name}
                  value={field.value ?? ""}
                  onValueChange={(value) => field.onChange(value as TransmissionCode)}
                >
                  <SelectTrigger id="car-transmission" ref={field.ref} className="w-full" aria-invalid={fieldState.invalid}>
                    <SelectValue placeholder="Choose" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(transmissionLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            name="odometer"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="car-odometer">Odometer</FieldLabel>
                <Select
                  name={field.name}
                  value={field.value ?? ""}
                  onValueChange={(value) => field.onChange(value as OdometerRange)}
                >
                  <SelectTrigger id="car-odometer" ref={field.ref} className="w-full" aria-invalid={fieldState.invalid}>
                    <SelectValue placeholder="Choose" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(odometerLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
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

      <Controller
        name="cleanTitle"
        control={control}
        render={({ field, fieldState }) => (
          <FieldSet data-invalid={fieldState.invalid}>
            <FieldLegend>Has this car ever had a salvage, rebuilt or flood title?</FieldLegend>
            <FieldDescription>Cars that were declared a total loss can&apos;t be listed.</FieldDescription>
            <RadioGroup
              name={field.name}
              className="grid gap-3 sm:grid-cols-2"
              value={field.value === undefined ? "" : field.value ? "clean" : "branded"}
              onValueChange={(value) => field.onChange(value === "clean")}
              aria-invalid={fieldState.invalid}
            >
              <FieldLabel htmlFor="title-clean">
                <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                  <FieldContent>
                    <FieldTitle>No, it has a clean title</FieldTitle>
                  </FieldContent>
                  <RadioGroupItem id="title-clean" value="clean" aria-invalid={fieldState.invalid} />
                </Field>
              </FieldLabel>
              <FieldLabel htmlFor="title-branded">
                <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                  <FieldContent>
                    <FieldTitle>Yes, it was a total loss</FieldTitle>
                  </FieldContent>
                  <RadioGroupItem id="title-branded" value="branded" aria-invalid={fieldState.invalid} />
                </Field>
              </FieldLabel>
            </RadioGroup>
            <FieldError errors={[fieldState.error]} />
          </FieldSet>
        )}
      />

      <StepError message={step.error?.message} />
      <WizardActions onBack={onBack} busy={step.busy} />
    </form>
  );
}
