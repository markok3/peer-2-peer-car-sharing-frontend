"use client";

import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { isApiError } from "@/lib/api/apiResult";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import { useImageUpload, type UploadedImage } from "@/features/media";
import {
  availabilityStepSchema,
  goalsStepSchema,
  monthlyTripsStepSchema,
  vehicleDetailsStepSchema,
  type AvailabilityStepInput,
  type GoalsStepInput,
  type MonthlyTripsStepInput,
  type VehicleDetailsStepInput,
} from "../schemas/listingStepSchemas";
import { mileageDefaults, toMileageRequest } from "../schemas/mileageSchema";
import { useListingActions } from "./useListingActions";

/** Step "Your goals" (optional). */
export function useGoalsStep(onSaved: () => void) {
  const actions = useListingActions();
  const form = useForm<GoalsStepInput>({
    resolver: zodResolver(goalsStepSchema),
    defaultValues: { goals: actions.listing?.sharingGoals ?? [], carUsage: actions.listing?.carUsage ?? undefined },
  });
  return {
    form,
    onSubmit: form.handleSubmit(async (values) => {
      try {
        await actions.saveGoals({ goals: values.goals, carUsage: values.carUsage });
        onSaved();
      } catch (error) {
        applyServerErrors(form, error);
      }
    }),
    busy: actions.busy,
    error: actions.error,
  };
}

/** Step "Monthly trips" (optional). */
export function useMonthlyTripsStep(onSaved: () => void) {
  const actions = useListingActions();
  const form = useForm<MonthlyTripsStepInput>({
    resolver: zodResolver(monthlyTripsStepSchema),
    defaultValues: { target: actions.listing?.monthlySharingTarget ?? undefined },
  });
  return {
    form,
    onSubmit: form.handleSubmit(async (values) => {
      try {
        await actions.saveMonthlyTrips({ target: values.target });
        onSaved();
      } catch (error) {
        applyServerErrors(form, error);
      }
    }),
    busy: actions.busy,
    error: actions.error,
  };
}

/** Step "Car availability": how renters book, notice, shortest and longest trip, and the daily price. */
export function useAvailabilityStep(onSaved: () => void) {
  const actions = useListingActions();
  const saved = actions.listing;
  const form = useForm<AvailabilityStepInput>({
    resolver: zodResolver(availabilityStepSchema),
    defaultValues: {
      advanceNotice: saved?.availability?.advanceNotice ?? "ONE_DAY",
      bookingMode: saved?.availability?.bookingMode ?? "INSTANT",
      minTripDays: saved?.availability?.minTripDays ?? 1,
      maxTripDays: saved?.availability?.maxTripDays ?? 30,
      price: saved?.dailyPrice ? String(saved.dailyPrice.amount) : "",
      currency: saved?.dailyPrice?.currency ?? "EUR",
      // A car whose availability isn't saved yet starts with a suggested allowance (extra mileage v1).
      ...mileageDefaults(saved?.availability ? saved.rentalTerms : null),
    },
  });
  return {
    form,
    onSubmit: form.handleSubmit(async (values) => {
      try {
        await actions.saveAvailability({
          advanceNotice: values.advanceNotice,
          minTripDays: values.minTripDays,
          maxTripDays: values.maxTripDays,
          dailyPrice: { amount: Number(values.price), currency: values.currency },
          bookingMode: values.bookingMode,
          mileage: toMileageRequest(values, values.currency),
        });
        onSaved();
      } catch (error) {
        applyServerErrors(form, error);
      }
    }),
    currency: useWatch({ control: form.control, name: "currency" }),
    busy: actions.busy,
    error: actions.error,
  };
}

/** Step "Vehicle details". */
export function useVehicleDetailsStep(onSaved: () => void) {
  const actions = useListingActions();
  const saved = actions.listing;
  const form = useForm<VehicleDetailsStepInput>({
    resolver: zodResolver(vehicleDetailsStepSchema),
    defaultValues: {
      plate: saved?.specs?.plate ?? "",
      bodyType: saved?.specs?.bodyType,
      fuelType: saved?.specs?.fuelType,
      seats: saved?.specs?.seats ?? 5,
      doors: saved?.specs?.doors ?? 5,
      features: saved?.features ?? [],
      description: saved?.description ?? "",
    },
  });
  return {
    form,
    onSubmit: form.handleSubmit(async (values) => {
      try {
        await actions.saveVehicleDetails({ ...values, description: values.description || null });
        onSaved();
      } catch (error) {
        applyServerErrors(form, error);
      }
    }),
    busy: actions.busy,
    error: actions.error,
  };
}

/** How often, and how long apart, adding photos to a live listing is tried while Listing hears they are processed. */
const LIVE_PHOTO_ATTEMPTS = 6;
const LIVE_PHOTO_RETRY_MS = 1500;

export type PhotoTile = { imageId: string; url: string | null; processing: boolean };

/**
 * Step "Car photos": upload several photos at once, reorder them (the first is the cover), remove some. The listing
 * keeps the order; Media's processed URLs arrive in the listing shortly after the upload.
 */
export function useCarPhotosStep() {
  const actions = useListingActions();
  const { upload, uploading, error: uploadError } = useImageUpload("PUBLIC");
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [rejected, setRejected] = useState<string[]>([]);
  const [attempted, setAttempted] = useState(false);
  const photos = actions.listing?.photos ?? [];
  const processing = photos.some((photo) => !photo.processed);
  const { reload } = actions;

  // Media's processed URLs reach the listing a moment after the upload: refresh until every photo has them.
  useEffect(() => {
    if (!processing) return;
    const timer = setInterval(() => reload().catch(() => undefined), 2000);
    return () => clearInterval(timer);
  }, [processing, reload]);

  const tiles: PhotoTile[] = photos.map((photo) => ({
    imageId: photo.imageId,
    url: photo.mediumUrl ?? previews[photo.imageId] ?? null,
    processing: !photo.processed,
  }));
  const ids = photos.map((photo) => photo.imageId);

  async function add(files: File[]) {
    const uploaded: UploadedImage[] = await upload(files);
    setPreviews((current) => ({
      ...current,
      ...Object.fromEntries(uploaded.map((image) => [image.id, image.previewUrl])),
    }));
    setRejected(uploaded.filter((image) => image.status === "REJECTED").map((image) => image.rejectionReason ?? ""));
    const ready = uploaded.filter((image) => image.status === "READY").map((image) => image.id);
    if (ready.length) {
      await savePhotosOnceKnown([...ids, ...ready].slice(0, 20));
    }
  }

  /**
   * Media says the photos are ready, but Listing hears it a moment later (Media's event travels through Kafka). A
   * listing in progress keeps them as processing meanwhile; a live one only shows processed photos and refuses them
   * (422) until the event arrived, so that save is tried again for a few seconds.
   */
  async function savePhotosOnceKnown(photoIds: string[]) {
    const live = actions.listing !== null && actions.listing.status !== "IN_PROGRESS";
    for (let attempt = 1; ; attempt++) {
      try {
        return await actions.savePhotos(photoIds);
      } catch (error) {
        if (!live || attempt >= LIVE_PHOTO_ATTEMPTS || !isApiError(error) || error.status !== 422) throw error;
        await new Promise((resolve) => setTimeout(resolve, LIVE_PHOTO_RETRY_MS));
      }
    }
  }

  function move(imageId: string, offset: -1 | 1) {
    const from = ids.indexOf(imageId);
    const to = from + offset;
    if (to < 0 || to >= ids.length) return;
    const reordered = [...ids];
    [reordered[from], reordered[to]] = [reordered[to], reordered[from]];
    return actions.savePhotos(reordered);
  }

  return {
    tiles,
    add,
    move,
    remove: (imageId: string) => actions.savePhotos(ids.filter((id) => id !== imageId)),
    uploading,
    busy: actions.busy || uploading,
    error: uploadError ?? actions.error?.message ?? null,
    rejected: rejected.filter(Boolean),
    /** Shown after Continue without any photo. */
    missingPhotos: attempted && tiles.length === 0 ? "Add at least one photo of your car." : null,
    /** Continue: needs at least one photo. */
    submit(onSaved: () => void) {
      setAttempted(true);
      if (tiles.length > 0) onSaved();
    },
  };
}
