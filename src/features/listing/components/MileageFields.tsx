"use client";

import { Controller, useWatch, type Control, type FieldValues, type Path } from "react-hook-form";
import { Gauge } from "lucide-react";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Switch } from "@/components/ui/switch";
import { MAX_DAILY_MILEAGE_LIMIT, MAX_EXTRA_KM_FEE, MIN_EXTRA_KM_FEE } from "../schemas/mileageSchema";

type MileageFormValues = FieldValues & { limited: boolean; dailyMileageLimit: string; extraKmFee: string };

/**
 * Extra mileage v1: limit the kilometres a day (switch), the allowance and the fee per extra km. Used by the listing
 * wizard's availability step and the car's mileage page; the form holds `limited`, `dailyMileageLimit` and `extraKmFee`.
 */
export function MileageFields<T extends MileageFormValues>({ control, currency }: { control: Control<T>; currency: string }) {
  const limited = useWatch({ control, name: "limited" as Path<T> }) as boolean;
  return (
    <FieldGroup className="gap-6">
      <Controller
        name={"limited" as Path<T>}
        control={control}
        render={({ field }) => (
          <Field orientation="horizontal">
            <Switch
              id="mileage-limited"
              name={field.name}
              checked={Boolean(field.value)}
              onCheckedChange={field.onChange}
              onBlur={field.onBlur}
            />
            <FieldLabel htmlFor="mileage-limited" className="font-normal">
              <Gauge className="size-4 text-muted-foreground" aria-hidden="true" />
              Limit the kilometres a day
            </FieldLabel>
          </Field>
        )}
      />
      {limited ? (
        <div className="grid gap-6 sm:grid-cols-2">
          <Controller
            name={"dailyMileageLimit" as Path<T>}
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="daily-mileage-limit">Included a day</FieldLabel>
                <InputGroup>
                  <InputGroupInput
                    {...field}
                    value={String(field.value ?? "")}
                    id="daily-mileage-limit"
                    inputMode="numeric"
                    placeholder="300"
                    aria-invalid={fieldState.invalid}
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupText>km / day</InputGroupText>
                  </InputGroupAddon>
                </InputGroup>
                <FieldDescription>
                  Up to {MAX_DAILY_MILEAGE_LIMIT.toLocaleString("en-GB")} km. A trip includes this times its days.
                </FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            name={"extraKmFee" as Path<T>}
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="extra-km-fee">Fee per extra km</FieldLabel>
                <InputGroup>
                  <InputGroupInput
                    {...field}
                    value={String(field.value ?? "")}
                    id="extra-km-fee"
                    inputMode="decimal"
                    placeholder="0.25"
                    aria-invalid={fieldState.invalid}
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupText>{currency} / km</InputGroupText>
                  </InputGroupAddon>
                </InputGroup>
                <FieldDescription>
                  From {MIN_EXTRA_KM_FEE.toFixed(2)} to {MAX_EXTRA_KM_FEE.toFixed(2)}. Charged to the renter&apos;s card after the trip.
                </FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        </div>
      ) : (
        <FieldDescription>Renters can drive as far as they like. Unlimited kilometres attract more bookings.</FieldDescription>
      )}
    </FieldGroup>
  );
}
