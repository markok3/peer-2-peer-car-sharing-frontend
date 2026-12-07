"use client";

import { Controller } from "react-hook-form";
import { Plane, Truck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
  FieldSet,
  FieldLegend,
  FieldTitle,
} from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { formatMoney } from "@/lib/format";
import { useDeliverySettingsForm } from "../hooks/useDeliverySettings";
import { FREE_FROM_DAYS, type AirportHandover, type DeliverySettingsData } from "../models/Delivery";

const HANDOVERS: { value: AirportHandover; title: string; description: string }[] = [
  {
    value: "MEET_AT_ARRIVALS",
    title: "Meet at arrivals",
    description: "You meet the renter in the arrivals hall and hand over the keys.",
  },
  {
    value: "AIRPORT_CAR_PARK",
    title: "Airport car park",
    description: "The car waits in the car park; you send the spot, a photo and how to get the key (a lockbox).",
  },
];

type DeliverySettingsFormProps = {
  data: DeliverySettingsData;
  onSaved: (next: DeliverySettingsData) => void;
};

/** Address delivery (radius and fees) and airport handovers; saving replaces both. */
export function DeliverySettingsForm({ data, onSaved }: DeliverySettingsFormProps) {
  const settings = useDeliverySettingsForm(data, onSaved);
  const { control } = settings.form;

  return (
    <form className="flex flex-col gap-6" noValidate onSubmit={settings.onSubmit}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Truck className="size-5 text-primary" aria-hidden="true" />
            <label htmlFor="delivery-address">Deliver to the renter&apos;s address</label>
          </CardTitle>
          <CardDescription>
            Renters pick an address within your radius at checkout. One fee covers bringing the car and picking it up.
          </CardDescription>
          <CardAction>
            <Controller
              name="addressEnabled"
              control={control}
              render={({ field }) => (
                <Switch
                  id="delivery-address"
                  name={field.name}
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  onBlur={field.onBlur}
                  disabled={!settings.hasLocation}
                />
              )}
            />
          </CardAction>
        </CardHeader>
        {!settings.hasLocation && (
          <CardContent>
            <Alert variant="warning">
              <AlertDescription>Add the car&apos;s pick-up spot first: the radius is measured from it.</AlertDescription>
            </Alert>
          </CardContent>
        )}
        {settings.addressEnabled && (
          <CardContent>
            <FieldGroup>
              <Controller
                name="radiusKm"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldTitle className="flex w-full justify-between">
                      <span>Delivery radius</span>
                      <span className="tabular-nums">{field.value} km</span>
                    </FieldTitle>
                    <Slider
                      name={field.name}
                      min={1}
                      max={50}
                      step={1}
                      value={[field.value]}
                      onValueChange={([value]) => field.onChange(value)}
                      aria-label="Delivery radius in kilometres"
                      aria-invalid={fieldState.invalid}
                    />
                    <FieldDescription>Straight-line distance from the car&apos;s pick-up spot, 1 to 50 km.</FieldDescription>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
              <div className="grid gap-6 sm:grid-cols-3">
                <Controller
                  name="baseFee"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="delivery-base-fee">Delivery fee</FieldLabel>
                      <InputGroup>
                        <InputGroupInput
                          {...field}
                          id="delivery-base-fee"
                          inputMode="decimal"
                          placeholder="10"
                          aria-invalid={fieldState.invalid}
                        />
                        <InputGroupAddon align="inline-end">
                          <InputGroupText>{settings.currency}</InputGroupText>
                        </InputGroupAddon>
                      </InputGroup>
                      <FieldDescription>0 for free delivery.</FieldDescription>
                      <FieldError errors={[fieldState.error]} />
                    </Field>
                  )}
                />
                <Controller
                  name="feePerKm"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="delivery-fee-per-km">Plus per km (optional)</FieldLabel>
                      <InputGroup>
                        <InputGroupInput
                          {...field}
                          id="delivery-fee-per-km"
                          inputMode="decimal"
                          placeholder="1"
                          aria-invalid={fieldState.invalid}
                        />
                        <InputGroupAddon align="inline-end">
                          <InputGroupText>{settings.currency} / km</InputGroupText>
                        </InputGroupAddon>
                      </InputGroup>
                      <FieldDescription>Every started km from the car.</FieldDescription>
                      <FieldError errors={[fieldState.error]} />
                    </Field>
                  )}
                />
                <Controller
                  name="freeFromDays"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="delivery-free-from">Free delivery</FieldLabel>
                      <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger id="delivery-free-from" ref={field.ref} className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="NEVER">Never</SelectItem>
                          {FREE_FROM_DAYS.map((days) => (
                            <SelectItem key={days} value={String(days)}>
                              Trips of {days}+ days
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FieldDescription>Longer trips can get it free.</FieldDescription>
                      <FieldError errors={[fieldState.error]} />
                    </Field>
                  )}
                />
              </div>
              {settings.preview && (
                <p className="text-sm text-muted-foreground" aria-live="polite">
                  A renter {settings.preview.km} km away pays {formatMoney(settings.preview.fee, settings.currency)} for
                  delivery.
                </p>
              )}
            </FieldGroup>
          </CardContent>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plane className="size-5 text-primary" aria-hidden="true" />
            Airport handover
          </CardTitle>
          <CardDescription>
            Hand the car over at an airport and take it back there. Set a fee that covers the airport&apos;s parking and
            your time, and check the airport&apos;s rules for handovers in its car parks.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            {settings.airportFields.map((entry, index) => {
              const airport = settings.airportOf(entry.airport);
              return (
                <div key={entry.id} className="contents">
                  {index > 0 && <FieldSeparator />}
                  <Controller
                    name={`airports.${index}.enabled`}
                    control={control}
                    render={({ field }) => (
                      <Field orientation="horizontal">
                        <FieldContent>
                          <FieldLabel htmlFor={`airport-${entry.airport}`}>
                            {airport?.name ?? entry.airport} ({entry.airport})
                          </FieldLabel>
                          <FieldDescription>{airport?.city}</FieldDescription>
                        </FieldContent>
                        <Switch
                          id={`airport-${entry.airport}`}
                          name={field.name}
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          onBlur={field.onBlur}
                        />
                      </Field>
                    )}
                  />
                  {settings.form.watch(`airports.${index}.enabled`) && (
                    <AirportFields index={index} code={entry.airport} control={control} currency={settings.currency} />
                  )}
                </div>
              );
            })}
          </FieldGroup>
        </CardContent>
      </Card>

      {settings.formError && (
        <Alert variant="error">
          <AlertDescription>{settings.formError}</AlertDescription>
        </Alert>
      )}
      <div className="flex justify-end">
        <Button type="submit" disabled={settings.saving}>
          {settings.saving && <Spinner />}
          Save delivery settings
        </Button>
      </div>
    </form>
  );
}

type AirportFieldsProps = {
  index: number;
  code: string;
  control: ReturnType<typeof useDeliverySettingsForm>["form"]["control"];
  currency: string;
};

/** Fee, handover and instructions of one airport the host switched on. */
function AirportFields({ index, code, control, currency }: AirportFieldsProps) {
  return (
    <div className="flex flex-col gap-6 rounded-lg border bg-muted/40 p-4">
      <Controller
        name={`airports.${index}.fee`}
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="sm:max-w-xs">
            <FieldLabel htmlFor={`airport-${code}-fee`}>Airport fee</FieldLabel>
            <InputGroup>
              <InputGroupInput
                {...field}
                id={`airport-${code}-fee`}
                inputMode="decimal"
                placeholder="25"
                aria-invalid={fieldState.invalid}
              />
              <InputGroupAddon align="inline-end">
                <InputGroupText>{currency}</InputGroupText>
              </InputGroupAddon>
            </InputGroup>
            <FieldDescription>Covers parking and your time, for the whole trip.</FieldDescription>
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <Controller
        name={`airports.${index}.handover`}
        control={control}
        render={({ field, fieldState }) => (
          <FieldSet data-invalid={fieldState.invalid}>
            <FieldLegend variant="label">How you hand it over</FieldLegend>
            <RadioGroup name={field.name} value={field.value} onValueChange={field.onChange} className="grid gap-3 sm:grid-cols-2">
              {HANDOVERS.map((option) => (
                <FieldLabel key={option.value} htmlFor={`airport-${code}-${option.value}`}>
                  <Field orientation="horizontal">
                    <FieldContent>
                      <FieldTitle>{option.title}</FieldTitle>
                      <FieldDescription>{option.description}</FieldDescription>
                    </FieldContent>
                    <RadioGroupItem id={`airport-${code}-${option.value}`} value={option.value} />
                  </Field>
                </FieldLabel>
              ))}
            </RadioGroup>
            <FieldError errors={[fieldState.error]} />
          </FieldSet>
        )}
      />
      <Controller
        name={`airports.${index}.instructions`}
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`airport-${code}-instructions`}>Instructions for the renter (optional)</FieldLabel>
            <Textarea
              {...field}
              id={`airport-${code}-instructions`}
              rows={3}
              placeholder="Car park P1, level 0. The key is in a lockbox on the rear wheel; I send the code on the day."
              aria-invalid={fieldState.invalid}
            />
            <FieldDescription>Shown to the renter once the trip is booked.</FieldDescription>
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
    </div>
  );
}
