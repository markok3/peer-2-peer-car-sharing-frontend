"use client";

import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { mapConfig } from "@/config/map";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { LatLng } from "@/lib/geo";
import { useAppDispatch } from "@/store/hooks";
import { parkingSpotSchema, type ParkingSpotInput } from "../schemas/parkingSpotSchema";
import { markParkingSpot } from "../store/inspectionsThunks";
import type { InspectionWizardModel } from "./useInspectionWizard";

/**
 * Step "Where you left it" (check-out of a delivered trip): the host collects the car where the renter leaves it, so
 * the renter puts the pin there (it starts at the phone's position), adds a note and a photo of the spot (required at
 * an airport: the level and space number).
 */
export function useParkingSpotStep(wizard: InspectionWizardModel, deliveryPoint: LatLng | null) {
  const dispatch = useAppDispatch();
  const inspection = wizard.inspection;
  const photoRequired = inspection?.parkingPhotoRequired ?? false;
  const saved = inspection?.parkingSpot ?? null;
  const form = useForm<ParkingSpotInput>({
    resolver: zodResolver(parkingSpotSchema(photoRequired)),
    defaultValues: {
      point: saved ? { latitude: saved.latitude, longitude: saved.longitude } : null,
      note: saved?.note ?? "",
      imageId: wizard.camera.photoIn("PARKING")?.imageId ?? "",
    },
  });
  const [point, imageId] = useWatch({ control: form.control, name: ["point", "imageId"] });
  const [locating, setLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);

  /** Puts the pin at the phone's position. */
  const locate = () => {
    if (!navigator.geolocation) {
      setLocationMessage("Your browser can't share your location. Find the spot on the map instead.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        form.setValue(
          "point",
          { latitude: position.coords.latitude, longitude: position.coords.longitude },
          { shouldValidate: form.formState.isSubmitted, shouldDirty: true },
        );
        setLocationMessage(null);
        setLocating(false);
      },
      () => {
        setLocationMessage("Your phone didn't share its location. Find the spot on the map instead.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  // A new spot starts at the phone's position, once.
  const located = useRef(false);
  useEffect(() => {
    if (located.current || saved) return;
    located.current = true;
    locate();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on opening the step
  }, []);

  /**
   * Without the phone's position, the map starts where the host delivered the car (the address or the airport), else
   * in the default city, and the renter drags it to the spot.
   */
  const startHere = () => {
    setLocationMessage(null);
    form.setValue(
      "point",
      deliveryPoint ?? { latitude: mapConfig.defaultPlace.latitude, longitude: mapConfig.defaultPlace.longitude },
      { shouldDirty: true },
    );
  };

  const movePin = (next: LatLng) => form.setValue("point", next, { shouldDirty: true });

  const takePhoto = async (file: File) => {
    const uploaded = await wizard.camera.uploadPhoto("PARKING", file);
    if (uploaded) form.setValue("imageId", uploaded, { shouldValidate: form.formState.isSubmitted });
  };

  const onSubmit = form.handleSubmit(async (values) => {
    if (!values.point) return;
    try {
      await dispatch(
        markParkingSpot({
          bookingId: wizard.bookingId,
          stage: wizard.stage,
          ...values.point,
          note: values.note || null,
          imageId: values.imageId || null,
        }),
      ).unwrap();
      wizard.goNext();
    } catch (error) {
      applyServerErrors(form, error);
    }
  });

  return {
    form,
    onSubmit,
    point,
    imageId,
    photoRequired,
    hasMap: Boolean(mapConfig.apiKey),
    locate,
    locating,
    locationMessage,
    startHere,
    movePin,
    takePhoto,
  };
}
