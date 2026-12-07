"use client";

import { Controller } from "react-hook-form";
import { MapPin, Plane, Search, Truck } from "lucide-react";
import { LocationPinPicker } from "@/components/location/LocationPinPicker";
import { PlaceAutocomplete } from "@/components/location/PlaceAutocomplete";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { formatFee } from "@/lib/format";
import type { DeliveryChoice } from "../hooks/useDeliveryChoice";
import type { CarDelivery } from "../models/BookableCar";
import { airportHandoverLabels } from "../models/Delivery";
import { ADDRESS, PICKUP } from "../schemas/deliveryChoiceSchema";

type CheckoutDeliveryCardProps = {
  delivery: DeliveryChoice;
  city: string;
  currency: string;
  days: number;
  disabled?: boolean;
};

/** "€10 + €1/km, free for trips of 7 days or more": the host's address terms, before the renter's address. */
function addressTermsText(offer: NonNullable<CarDelivery["address"]>, days: number): string {
  if (offer.freeFromDays && days >= offer.freeFromDays) return `Free for a trip of ${days} days`;
  const { baseFee, feePerKm } = offer;
  const base = baseFee.amount === 0 && !feePerKm ? "Free" : formatFee(baseFee.amount, baseFee.currency);
  const fee = feePerKm ? `${base} + ${formatFee(feePerKm.amount, feePerKm.currency)}/km` : base;
  const free = offer.freeFromDays ? `, free for trips of ${offer.freeFromDays} days or more` : "";
  return `${fee}${free}. Up to ${offer.radiusKm} km from the car.`;
}

/**
 * Checkout's "Where do you want the car?" (Turo's delivery picker): pick it up at the host's spot, delivery to an
 * address (suggestions, then the pin on the map) or to an airport the host hands over at, each with its fee. The fee
 * of an address shows once Booking has priced it.
 */
export function CheckoutDeliveryCard({ delivery, city, currency, days, disabled = false }: CheckoutDeliveryCardProps) {
  const { form, addressOffer, airports } = delivery;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Truck className="size-5 text-muted-foreground" /> Where do you want the car?
        </CardTitle>
        <CardDescription>The host brings it and collects it at the end of the trip at the same place.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Controller
          name="method"
          control={form.control}
          render={({ field }) => (
            <FieldSet>
              <RadioGroup
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                disabled={disabled}
                className="grid gap-3"
              >
                <FieldLabel htmlFor="delivery-pickup">
                  <Field orientation="horizontal">
                    <MapPin className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
                    <FieldContent>
                      <FieldTitle>Pick it up from the host</FieldTitle>
                      <FieldDescription>In {city}. You get the exact address once the trip is confirmed.</FieldDescription>
                    </FieldContent>
                    <span className="text-body-sm font-medium">Free</span>
                    <RadioGroupItem id="delivery-pickup" value={PICKUP} />
                  </Field>
                </FieldLabel>
                {addressOffer && (
                  <FieldLabel htmlFor="delivery-address">
                    <Field orientation="horizontal">
                      <Truck className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
                      <FieldContent>
                        <FieldTitle>Deliver to an address</FieldTitle>
                        <FieldDescription>{addressTermsText(addressOffer, days)}</FieldDescription>
                      </FieldContent>
                      <RadioGroupItem id="delivery-address" value={ADDRESS} />
                    </Field>
                  </FieldLabel>
                )}
                {airports.map((airport) => (
                  <FieldLabel key={airport.code} htmlFor={`delivery-${airport.code}`}>
                    <Field orientation="horizontal">
                      <Plane className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
                      <FieldContent>
                        <FieldTitle>{airport.name}</FieldTitle>
                        <FieldDescription>
                          {airportHandoverLabels[airport.handover]}. The host sends the details once the trip is
                          confirmed.
                        </FieldDescription>
                      </FieldContent>
                      <span className="text-body-sm font-medium tabular-nums">
                        {formatFee(airport.fee.amount, airport.fee.currency)}
                      </span>
                      <RadioGroupItem id={`delivery-${airport.code}`} value={airport.code} />
                    </Field>
                  </FieldLabel>
                ))}
              </RadioGroup>
            </FieldSet>
          )}
        />

        {delivery.method === ADDRESS && (
          <div className="flex flex-col gap-4">
            <Controller
              name="address"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="delivery-address-input">Delivery address</FieldLabel>
                  <PlaceAutocomplete
                    id="delivery-address-input"
                    name={field.name}
                    ref={field.ref}
                    value={field.value}
                    onValueChange={field.onChange}
                    onBlur={field.onBlur}
                    onPlaceSelect={delivery.choosePlace}
                    kind="address"
                    bias={delivery.bias}
                    disabled={disabled}
                    placeholder={delivery.hasMap ? "Start typing and choose the address" : "Street, number and city"}
                    autoComplete="street-address"
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            {delivery.pin && delivery.hasMap ? (
              <Field>
                <FieldTitle>Is the pin in the right spot?</FieldTitle>
                <FieldDescription>Drag the map so the pin marks where the host should bring the car.</FieldDescription>
                <LocationPinPicker value={delivery.pin} onChange={delivery.movePin} label="Delivery spot" />
              </Field>
            ) : (
              !delivery.pin && (
                <div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => delivery.locate()}
                    disabled={delivery.locating || disabled}
                  >
                    {delivery.locating ? <Spinner /> : <Search />}
                    {delivery.hasMap ? "Find on the map" : "Check address"}
                  </Button>
                </div>
              )
            )}
            {delivery.locationMessage && (
              <p className="text-body-sm text-muted-foreground">{delivery.locationMessage}</p>
            )}
          </div>
        )}

        {delivery.quoting && (
          <p className="flex items-center gap-2 text-body-sm text-muted-foreground">
            <Spinner /> Checking delivery…
          </p>
        )}
        {delivery.problem && (
          <Alert variant="error">
            <AlertDescription>{delivery.problem}</AlertDescription>
          </Alert>
        )}
        {delivery.method === ADDRESS && delivery.quote?.deliverable && (
          <p className="text-body-sm text-muted-foreground">
            {delivery.quote.distanceKm} km from the car. Delivery:{" "}
            <span className="font-medium text-foreground">
              {delivery.fee ? formatFee(delivery.fee, currency) : "Free"}
            </span>
            .
          </p>
        )}
      </CardContent>
    </Card>
  );
}
