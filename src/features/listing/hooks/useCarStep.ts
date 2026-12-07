"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { unwrap } from "@/lib/api/apiResult";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import { geocodeAddress } from "../api/geocodingApi";
import type { TransmissionCode } from "../models/ListingEnums";
import { carStepSchema, VIN_PATTERN, type CarStepInput, type CarStepValues } from "../schemas/listingStepSchemas";
import { useListingActions } from "./useListingActions";
import { useVehicleCatalog } from "./useVehicleCatalog";

type Point = { latitude: number; longitude: number };

function transmissionOf(text: string | null): TransmissionCode | null {
  if (!text) return null;
  return /manual|standard/i.test(text) ? "MANUAL" : /auto|cvt|dct|dual/i.test(text) ? "AUTOMATIC" : null;
}

/**
 * Step "Your car" (React Hook Form + zod): where the car is, its VIN (which prefills year, make, model and
 * transmission), make/model/year from the vehicle catalog (all editable), odometer and title. The pick-up point is
 * looked up from the address when the host continues; if OpenStreetMap doesn't know the street, the city centre is
 * used, so a host is never stuck on an address the map doesn't know.
 */
export function useCarStep(onSaved: () => void) {
  const actions = useListingActions();
  const saved = actions.listing;
  const form = useForm<CarStepInput, unknown, CarStepValues>({
    resolver: zodResolver(carStepSchema),
    defaultValues: {
      address: saved?.location?.address ?? "",
      city: saved?.location?.city ?? "",
      vin: saved?.car?.vin ?? "",
      year: saved?.car?.year,
      make: saved?.car?.make ?? "",
      model: saved?.car?.model ?? "",
      transmission: saved?.car?.transmission,
      odometer: saved?.condition?.odometer,
      cleanTitle: saved?.condition?.cleanTitle,
    },
  });
  const [year, make, vin] = useWatch({ control: form.control, name: ["year", "make", "vin"] });
  const catalog = useVehicleCatalog(year ?? null, make ?? "");

  const savedPoint = saved?.location ? { latitude: saved.location.latitude, longitude: saved.location.longitude } : null;
  const [point, setPoint] = useState<{ key: string; value: Point } | null>(
    saved?.location ? { key: `${saved.location.address}|${saved.location.city}`, value: savedPoint! } : null,
  );
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [vinMessage, setVinMessage] = useState<{ tone: "info" | "warning"; text: string } | null>(null);
  const [decoding, setDecoding] = useState(false);

  /** Coordinates of the address and city now in the form (cached per address). */
  async function locate(): Promise<Point | null> {
    const address = (form.getValues("address") ?? "").trim();
    const city = (form.getValues("city") ?? "").trim();
    if (!address || !city) return null;
    const key = `${address}|${city}`;
    if (point?.key === key) return point.value;
    setLocating(true);
    setLocationMessage(null);
    try {
      const exact = await unwrap(geocodeAddress(address, city));
      const found = exact ?? (await unwrap(geocodeAddress("", city)));
      if (!found) {
        form.setError("city", { message: "We could not find this city. Check the spelling." });
        return null;
      }
      const value = { latitude: found.latitude, longitude: found.longitude };
      setPoint({ key, value });
      setLocationMessage(
        exact
          ? `Found: ${found.displayName}`
          : `We could not find the street on the map, so the pick-up point is the centre of ${city}. Guests only see the area.`,
      );
      return value;
    } catch {
      form.setError("address", { message: "Address lookup is not available right now. Try again in a moment." });
      return null;
    } finally {
      setLocating(false);
    }
  }

  async function decode() {
    const normalized = (form.getValues("vin") ?? "").replace(/\s/g, "").toUpperCase();
    if (!VIN_PATTERN.test(normalized)) {
      form.setError("vin", { message: "A VIN has 17 letters and digits, never I, O or Q." });
      return;
    }
    form.clearErrors("vin");
    setDecoding(true);
    setVinMessage(null);
    try {
      const decoded = await catalog.decode(normalized);
      if (decoded.yearOutOfRange) {
        setVinMessage({ tone: "warning", text: "This car is older than 20 years, so it cannot be listed." });
        return;
      }
      const options = { shouldValidate: form.formState.isSubmitted, shouldDirty: true };
      if (decoded.year) form.setValue("year", decoded.year, options);
      if (decoded.make) form.setValue("make", decoded.make, options);
      if (decoded.model) form.setValue("model", decoded.model, options);
      const transmission = transmissionOf(decoded.transmission);
      if (transmission) form.setValue("transmission", transmission, options);
      const found = [decoded.year, decoded.make, decoded.model].filter(Boolean).join(" ");
      setVinMessage(
        decoded.source === "NONE"
          ? { tone: "warning", text: "We could not read this VIN. Choose the year, make and model below." }
          : { tone: "info", text: `We found ${found}. Check it and fill in what is missing.` },
      );
    } catch {
      setVinMessage({ tone: "warning", text: "The VIN lookup is not available right now. Choose the car below." });
    } finally {
      setDecoding(false);
    }
  }

  /** Uses the browser's position as the pick-up point for the address now entered. */
  function useMyLocation() {
    if (!navigator.geolocation) return;
    const key = `${(form.getValues("address") ?? "").trim()}|${(form.getValues("city") ?? "").trim()}`;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setPoint({ key, value: { latitude: position.coords.latitude, longitude: position.coords.longitude } });
        setLocationMessage("Using your current location as the pick-up point.");
        setLocating(false);
      },
      () => {
        setLocationMessage("Your browser did not share your location.");
        setLocating(false);
      },
    );
  }

  const onSubmit = form.handleSubmit(async (values) => {
    const location = await locate();
    if (!location) return;
    try {
      await actions.saveCar({
        location: { ...location, address: values.address, city: values.city },
        vin: values.vin || null,
        make: values.make,
        model: values.model,
        year: values.year,
        transmission: values.transmission,
        odometer: values.odometer,
        cleanTitle: values.cleanTitle,
      });
      onSaved();
    } catch (error) {
      applyServerErrors(form, error);
    }
  });

  return {
    form,
    onSubmit,
    catalog,
    year: year ?? null,
    make: make ?? "",
    canDecode: !!vin?.trim(),
    decode,
    decoding,
    vinMessage,
    locate,
    useMyLocation,
    locating,
    locationMessage,
    /** Picking another year or make empties the model, which may not exist for it. */
    clearModel: () => form.setValue("model", ""),
    busy: actions.busy || locating || form.formState.isSubmitting,
    error: actions.error,
  };
}
