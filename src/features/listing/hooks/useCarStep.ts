"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { mapConfig } from "@/config/map";
import { unwrap } from "@/lib/api/apiResult";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { LatLng } from "@/lib/geo";
import type { PickedPlace } from "@/lib/maps/places";
import { geocodeAddress } from "@/lib/maps/geocodeAddress";
import type { TransmissionCode } from "../models/ListingEnums";
import { carStepSchema, VIN_PATTERN, type CarStepInput, type CarStepValues } from "../schemas/listingStepSchemas";
import { useListingActions } from "./useListingActions";
import { useVehicleCatalog } from "./useVehicleCatalog";

/** The pick-up pin, for the street and city it was set for (`key`); editing either by hand drops it. */
type Pin = { key: string; value: LatLng; anchor: LatLng | null };

const keyOf = (address: string | undefined, city: string | undefined) =>
  `${(address ?? "").trim()}|${(city ?? "").trim()}`;

function transmissionOf(text: string | null): TransmissionCode | null {
  if (!text) return null;
  return /manual|standard/i.test(text) ? "MANUAL" : /auto|cvt|dct|dual/i.test(text) ? "AUTOMATIC" : null;
}

/**
 * Step "Your car" (React Hook Form + zod): where the car is, its VIN (which prefills year, make, model and
 * transmission), make/model/year from the vehicle catalog (all editable), odometer and title.
 * <p>
 * Where (map location v1): the street comes from Google Places suggestions (they fill street and city), then the host
 * confirms the pin on a map, Airbnb style; the pin is the pick-up spot that is saved. Typed without a suggestion,
 * "Check address" (or continuing) looks it up with OpenStreetMap, falling back to the city centre; with a map the
 * host then checks the pin before continuing. Without a Google Maps key there is no map and the looked-up point is
 * used as before. Optional pick-up instructions say how to find the car there.
 */
export function useCarStep(onSaved: () => void) {
  const actions = useListingActions();
  const saved = actions.listing;
  const form = useForm<CarStepInput, unknown, CarStepValues>({
    resolver: zodResolver(carStepSchema),
    defaultValues: {
      address: saved?.location?.address ?? "",
      city: saved?.location?.city ?? "",
      pickupInstructions: saved?.location?.pickupInstructions ?? "",
      vin: saved?.car?.vin ?? "",
      year: saved?.car?.year,
      make: saved?.car?.make ?? "",
      model: saved?.car?.model ?? "",
      transmission: saved?.car?.transmission,
      odometer: saved?.condition?.odometer,
      cleanTitle: saved?.condition?.cleanTitle,
    },
  });
  const [year, make, vin, address, city] = useWatch({
    control: form.control,
    name: ["year", "make", "vin", "address", "city"],
  });
  const catalog = useVehicleCatalog(year ?? null, make ?? "");

  const [pin, setPin] = useState<Pin | null>(
    saved?.location
      ? {
          key: keyOf(saved.location.address, saved.location.city),
          value: { latitude: saved.location.latitude, longitude: saved.location.longitude },
          anchor: null,
        }
      : null,
  );
  /** The pin for the street and city now in the form; null after they were edited by hand. */
  const currentPin = pin && pin.key === keyOf(address, city) ? pin : null;
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [vinMessage, setVinMessage] = useState<{ tone: "info" | "warning"; text: string } | null>(null);
  const [decoding, setDecoding] = useState(false);

  /** A Google Places suggestion was chosen: it fills street and city and puts the pin there. */
  function choosePlace(place: PickedPlace) {
    const street = place.street ?? place.label.split(",")[0].trim();
    const placeCity = place.city ?? (form.getValues("city") ?? "");
    const options = { shouldValidate: form.formState.isSubmitted, shouldDirty: true };
    form.setValue("address", street, options);
    form.setValue("city", placeCity, options);
    setPin({ key: keyOf(street, placeCity), value: place.point, anchor: place.point });
    setLocationMessage(null);
  }

  /** The host moved the map under the pin. */
  function movePin(value: LatLng) {
    setPin((current) => (current ? { ...current, value } : current));
  }

  /** Coordinates of the address and city now in the form: the pin, or a lookup that places it. */
  async function locate(): Promise<LatLng | null> {
    const typedAddress = (form.getValues("address") ?? "").trim();
    const typedCity = (form.getValues("city") ?? "").trim();
    if (!typedAddress || !typedCity) {
      await form.trigger(["address", "city"]);
      return null;
    }
    const key = keyOf(typedAddress, typedCity);
    if (pin?.key === key) return pin.value;
    setLocating(true);
    setLocationMessage(null);
    try {
      const exact = await unwrap(geocodeAddress(typedAddress, typedCity));
      const found = exact ?? (await unwrap(geocodeAddress("", typedCity)));
      if (!found) {
        form.setError("city", { message: "We could not find this city. Check the spelling." });
        return null;
      }
      const value = { latitude: found.latitude, longitude: found.longitude };
      setPin({ key, value, anchor: exact ? value : null });
      const pinHint = mapConfig.apiKey ? " Move the map so the pin marks where the car is parked." : "";
      setLocationMessage(
        exact
          ? `Found: ${found.displayName}.${pinHint}`
          : `We could not find the street on the map, so the pin is in the centre of ${typedCity}.${pinHint || " Guests only see the area."}`,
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
    const key = keyOf(form.getValues("address"), form.getValues("city"));
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setPin({ key, value: { latitude: position.coords.latitude, longitude: position.coords.longitude }, anchor: null });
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
    const hadPin = !!currentPin;
    const location = await locate();
    if (!location) return;
    // A pin found only now: with a map, the host checks it first (the next Continue saves it).
    if (!hadPin && mapConfig.apiKey) return;
    try {
      await actions.saveCar({
        location: {
          ...location,
          address: values.address,
          city: values.city,
          pickupInstructions: values.pickupInstructions || null,
        },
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
    /** Google Places suggestions and the pin map are on (a Google Maps API key is set). */
    hasMap: !!mapConfig.apiKey,
    choosePlace,
    pin: currentPin?.value ?? null,
    pinAnchor: currentPin?.anchor ?? null,
    movePin,
    /** Suggestions near the saved spot or the default place come first. */
    bias: saved?.location ?? mapConfig.defaultPlace,
    /** Picking another year or make empties the model, which may not exist for it. */
    clearModel: () => form.setValue("model", ""),
    busy: actions.busy || locating || form.formState.isSubmitting,
    error: actions.error,
  };
}
