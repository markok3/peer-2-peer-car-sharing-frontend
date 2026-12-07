"use client";

import { useCallback, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { unwrap } from "@/lib/api/apiResult";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { ApiError } from "@/models/ApiError";
import { changeDelivery, getDeliverySettings } from "../api/listingApi";
import type { ChangeDeliveryRequest, DeliverySettingsData } from "../models/Delivery";
import { deliverySettingsSchema, toAmount, type DeliverySettingsInput } from "../schemas/deliverySettingsSchema";

const DEFAULT_RADIUS_KM = 10;

/**
 * The host's delivery settings of one car: loads the car's delivery and the airports once (this page only, so no
 * store), and reloads on "Try again".
 */
export function useDeliverySettings(listingId: string) {
  const [data, setData] = useState<DeliverySettingsData | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    unwrap(getDeliverySettings(listingId))
      .then((loaded) => {
        if (current) setData(loaded);
      })
      .catch((failure: ApiError) => {
        if (current) setError(failure);
      });
    return () => {
      current = false;
    };
  }, [listingId, attempt]);

  return {
    data,
    loading: data === null && error === null,
    error,
    retry: useCallback(() => {
      setError(null);
      setAttempt((count) => count + 1);
    }, []),
    saved: useCallback((next: DeliverySettingsData) => setData(next), []),
  };
}

/** The form of the delivery settings: what is saved now, as defaults; saving replaces all of it. */
export function useDeliverySettingsForm(data: DeliverySettingsData, onSaved: (next: DeliverySettingsData) => void) {
  const [formError, setFormError] = useState<string | null>(null);
  const offer = data.delivery.address;
  const form = useForm<DeliverySettingsInput>({
    resolver: zodResolver(deliverySettingsSchema),
    defaultValues: {
      addressEnabled: offer !== null,
      radiusKm: offer?.radiusKm ?? DEFAULT_RADIUS_KM,
      baseFee: offer ? String(offer.baseFee.amount) : "",
      feePerKm: offer?.feePerKm ? String(offer.feePerKm.amount) : "",
      freeFromDays: offer?.freeFromDays ? String(offer.freeFromDays) : "NEVER",
      airports: data.airports.map((airport) => {
        const saved = data.delivery.airports.find((entry) => entry.airport === airport.code);
        return {
          airport: airport.code,
          enabled: saved !== undefined,
          fee: saved ? String(saved.fee.amount) : "",
          handover: saved?.handover ?? "MEET_AT_ARRIVALS",
          instructions: saved?.instructions ?? "",
        };
      }),
    },
  });
  const airports = useFieldArray({ control: form.control, name: "airports" });

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    const money = (amount: string) => ({ amount: toAmount(amount), currency: data.currency });
    const request: ChangeDeliveryRequest = {
      address: values.addressEnabled
        ? {
            radiusKm: values.radiusKm,
            baseFee: money(values.baseFee),
            feePerKm: values.feePerKm === "" || toAmount(values.feePerKm) === 0 ? null : money(values.feePerKm),
            freeFromDays: values.freeFromDays === "NEVER" ? null : Number(values.freeFromDays),
          }
        : null,
      airports: values.airports
        .filter((airport) => airport.enabled)
        .map((airport) => ({
          airport: airport.airport,
          fee: money(airport.fee),
          handover: airport.handover,
          instructions: airport.instructions || null,
        })),
    };
    try {
      const listing = await unwrap(changeDelivery(data.listingId, request));
      onSaved({ ...data, delivery: listing.delivery });
      toast.success("Delivery settings saved");
    } catch (error) {
      applyServerErrors(form, error);
      setFormError((error as ApiError).message ?? "The delivery settings could not be saved.");
    }
  });

  const [addressEnabled, radiusKm, baseFee, feePerKm] = useWatch({
    control: form.control,
    name: ["addressEnabled", "radiusKm", "baseFee", "feePerKm"],
  });

  return {
    form,
    airportFields: airports.fields,
    airportOf: (code: string) => data.airports.find((airport) => airport.code === code),
    currency: data.currency,
    hasLocation: data.hasLocation,
    addressEnabled,
    preview: deliveryFeePreview([radiusKm, baseFee, feePerKm]),
    onSubmit,
    saving: form.formState.isSubmitting,
    formError,
  };
}

/** "A renter 8 km away pays 18": an example at about half the radius, so the host sees what the fees add up to. */
function deliveryFeePreview([radiusKm, baseFee, feePerKm]: [number, string, string]) {
  const base = toAmount(baseFee || "0");
  const perKm = toAmount(feePerKm || "0");
  if (Number.isNaN(base) || Number.isNaN(perKm)) return null;
  const km = Math.max(1, Math.round(radiusKm / 2));
  return { km, fee: base + perKm * km };
}
