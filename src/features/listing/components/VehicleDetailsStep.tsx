"use client";

import { Controller } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { WizardActions } from "@/components/wizard/WizardActions";
import { WizardStepHeader } from "@/components/wizard/WizardStepHeader";
import { useVehicleDetailsStep } from "../hooks/useListingSteps";
import {
  bodyTypeLabels,
  featureLabels,
  fuelTypeLabels,
  type BodyTypeCode,
  type FeatureCode,
  type FuelTypeCode,
} from "../models/ListingEnums";
import type { ListingStepProps } from "../models/ListingStepProps";
import { StepError } from "./StepError";

const SEAT_OPTIONS = [2, 4, 5, 6, 7, 8, 9];
const DOOR_OPTIONS = [2, 3, 4, 5];
const DESCRIPTION_MAX = 2000;

/** Step "Vehicle details": plate, body and fuel, seats and doors, features and the description guests read. */
export function VehicleDetailsStep({ eyebrow, onBack, onContinue }: ListingStepProps) {
  const step = useVehicleDetailsStep(onContinue);
  const { control } = step.form;
  return (
    <form className="space-y-10" noValidate onSubmit={step.onSubmit}>
      <WizardStepHeader
        eyebrow={eyebrow}
        title="Tell guests about your car"
        description="Accurate details help guests find your car and know what to expect."
      />
      <FieldSet>
        <FieldLegend>Basics</FieldLegend>
        <FieldGroup className="grid gap-6 sm:grid-cols-2">
          <Controller
            name="plate"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="plate">License plate</FieldLabel>
                <Input {...field} id="plate" className="uppercase" placeholder="SK 1234 AB" aria-invalid={fieldState.invalid} />
                <FieldDescription>Only shown to guests once a trip is booked.</FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            name="bodyType"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="body-type">Body type</FieldLabel>
                <Select name={field.name} value={field.value ?? ""} onValueChange={(value) => field.onChange(value as BodyTypeCode)}>
                  <SelectTrigger id="body-type" ref={field.ref} className="w-full" aria-invalid={fieldState.invalid}>
                    <SelectValue placeholder="Choose" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(bodyTypeLabels).map(([value, label]) => (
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
            name="fuelType"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="fuel-type">Fuel</FieldLabel>
                <Select name={field.name} value={field.value ?? ""} onValueChange={(value) => field.onChange(value as FuelTypeCode)}>
                  <SelectTrigger id="fuel-type" ref={field.ref} className="w-full" aria-invalid={fieldState.invalid}>
                    <SelectValue placeholder="Choose" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(fuelTypeLabels).map(([value, label]) => (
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
          <div className="grid grid-cols-2 gap-6">
            <Controller
              name="seats"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="seats">Seats</FieldLabel>
                  <Select name={field.name} value={String(field.value)} onValueChange={(value) => field.onChange(Number(value))}>
                    <SelectTrigger id="seats" ref={field.ref} className="w-full" aria-invalid={fieldState.invalid}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SEAT_OPTIONS.map((count) => (
                        <SelectItem key={count} value={String(count)}>
                          {count}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name="doors"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="doors">Doors</FieldLabel>
                  <Select name={field.name} value={String(field.value)} onValueChange={(value) => field.onChange(Number(value))}>
                    <SelectTrigger id="doors" ref={field.ref} className="w-full" aria-invalid={fieldState.invalid}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DOOR_OPTIONS.map((count) => (
                        <SelectItem key={count} value={String(count)}>
                          {count}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </div>
        </FieldGroup>
      </FieldSet>
      <Controller
        name="features"
        control={control}
        render={({ field, fieldState }) => (
          <FieldSet data-invalid={fieldState.invalid}>
            <FieldLegend>Features</FieldLegend>
            <FieldDescription>Choose everything your car has.</FieldDescription>
            <FieldGroup className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {(Object.keys(featureLabels) as FeatureCode[]).map((feature) => (
                <Field key={feature} orientation="horizontal">
                  <Checkbox
                    id={`feature-${feature}`}
                    name={field.name}
                    checked={field.value.includes(feature)}
                    onCheckedChange={(checked) =>
                      field.onChange(checked ? [...field.value, feature] : field.value.filter((f) => f !== feature))
                    }
                  />
                  <FieldLabel htmlFor={`feature-${feature}`} className="font-normal">
                    {featureLabels[feature]}
                  </FieldLabel>
                </Field>
              ))}
            </FieldGroup>
            <FieldError errors={[fieldState.error]} />
          </FieldSet>
        )}
      />
      <Controller
        name="description"
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="description">Description, optional</FieldLabel>
            <Textarea
              {...field}
              id="description"
              rows={6}
              placeholder="What makes your car great for a trip? Mention anything guests should know."
              aria-invalid={fieldState.invalid}
            />
            <FieldDescription>
              {field.value.length} / {DESCRIPTION_MAX}
            </FieldDescription>
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <StepError message={step.error?.message} />
      <WizardActions onBack={onBack} busy={step.busy} />
    </form>
  );
}
