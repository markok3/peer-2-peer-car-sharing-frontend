"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { mapConfig } from "@/config/map";
import { unwrap } from "@/lib/api/apiResult";
import type { LatLng } from "@/lib/geo";
import { geocodeAddress } from "@/lib/maps/geocodeAddress";
import type { PickedPlace } from "@/lib/maps/places";
import type { ApiError } from "@/models/ApiError";
import { getDeliveryQuote } from "../api/calendarApi";
import type { BookableCar } from "../models/BookableCar";
import type { DeliveryPlace, DeliveryQuote } from "../models/Delivery";
import { ADDRESS, deliveryChoiceSchema, PICKUP, type DeliveryChoiceValues } from "../schemas/deliveryChoiceSchema";

type QuoteAnswer = { key: string; quote: DeliveryQuote } | { key: string; error: ApiError };

/**
 * Checkout's "Where do you want the car?": pick it up at the host's spot, have it brought to an address (Google
 * Places suggestions, then the pin on the map, Airbnb and Uber style), or to one of the airports the host hands over
 * at. Each place is priced by Booking's delivery quote for these dates (radius check included); the page never
 * computes a fee. `place` is what checkout sends with the payment and the booking.
 */
export function useDeliveryChoice(car: BookableCar, startDate: string, endDate: string, datesOk: boolean) {
  const form = useForm<DeliveryChoiceValues>({
    resolver: zodResolver(deliveryChoiceSchema),
    defaultValues: { method: PICKUP, address: "", pin: null },
  });
  const [method, address, pin] = useWatch({ control: form.control, name: ["method", "address", "pin"] });
  const [locating, setLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const [answer, setAnswer] = useState<QuoteAnswer | null>(null);

  const trimmed = address.trim();
  /** The pin for the address now typed; null after the address was edited by hand. */
  const currentPin = pin && pin.address === trimmed ? pin : null;

  const place = useMemo<DeliveryPlace | null>(() => {
    if (method === PICKUP) return null;
    if (method === ADDRESS) {
      return currentPin
        ? { address: currentPin.address, latitude: currentPin.latitude, longitude: currentPin.longitude }
        : null;
    }
    return { airport: method };
  }, [method, currentPin]);
  const placeKey = place ? JSON.stringify(place) : null;

  useEffect(() => {
    if (!placeKey || !datesOk) return;
    let cancelled = false;
    unwrap(getDeliveryQuote(car.listingId, startDate, endDate, JSON.parse(placeKey) as DeliveryPlace)).then(
      (quote) => !cancelled && setAnswer({ key: placeKey, quote }),
      (error: ApiError) => !cancelled && setAnswer({ key: placeKey, error }),
    );
    return () => {
      cancelled = true;
    };
  }, [placeKey, datesOk, car.listingId, startDate, endDate]);

  const current = answer && answer.key === placeKey ? answer : null;
  const quote = current && "quote" in current ? current.quote : null;
  const quoting = place !== null && datesOk && current === null;
  /** Why the host can't bring the car there, or why the price could not be checked. */
  const problem =
    current && "error" in current
      ? "We couldn't check the delivery price. Try again in a moment."
      : quote && !quote.deliverable
        ? (quote.reason ?? "The host doesn't deliver there.")
        : null;
  /** The delivery fee: 0 for pick-up, null while unknown (no place yet, quoting, or not deliverable). */
  const fee = method === PICKUP ? 0 : quote?.deliverable ? (quote.feeAmount ?? 0) : null;

  const setOptions = () => ({ shouldValidate: form.formState.isSubmitted, shouldDirty: true });

  /** A Google Places suggestion was chosen: it fills the address and puts the pin there. */
  function choosePlace(picked: PickedPlace) {
    const label = (picked.formattedAddress || picked.label).trim();
    form.setValue("address", label, setOptions());
    form.setValue("pin", { address: label, ...picked.point }, setOptions());
    setLocationMessage(null);
  }

  /** The renter moved the map under the pin. */
  function movePin(point: LatLng) {
    if (!currentPin) return;
    form.setValue("pin", { ...currentPin, ...point }, { shouldDirty: true });
  }

  /** Looks up the typed address (no suggestion chosen, or no Google Maps key) and puts the pin there. */
  async function locate() {
    if (!trimmed) {
      await form.trigger("address");
      return;
    }
    setLocating(true);
    setLocationMessage(null);
    try {
      const found = await unwrap(geocodeAddress(trimmed, car.city));
      if (!found) {
        form.setError("address", { message: "We could not find this address. Check it or choose a suggestion." });
        return;
      }
      form.setValue("pin", { address: trimmed, latitude: found.latitude, longitude: found.longitude }, setOptions());
      setLocationMessage(
        mapConfig.apiKey
          ? `Found: ${found.displayName}. Move the map so the pin marks where the host should bring the car.`
          : `Found: ${found.displayName}.`,
      );
    } catch {
      form.setError("address", { message: "Address lookup is not available right now. Try again in a moment." });
    } finally {
      setLocating(false);
    }
  }

  const { delivery } = car;
  const chosenAirport = delivery.airports.find((airport) => airport.code === method) ?? null;

  return {
    form,
    /** The host offers any delivery for this car. */
    offered: delivery.address !== null || delivery.airports.length > 0,
    addressOffer: delivery.address,
    airports: delivery.airports,
    method,
    chosenAirport,
    hasMap: Boolean(mapConfig.apiKey),
    bias: delivery.near ?? undefined,
    pin: currentPin ? { latitude: currentPin.latitude, longitude: currentPin.longitude } : null,
    choosePlace,
    movePin,
    locate,
    locating,
    locationMessage,
    place,
    quote,
    quoting,
    problem,
    fee,
  };
}

export type DeliveryChoice = ReturnType<typeof useDeliveryChoice>;
