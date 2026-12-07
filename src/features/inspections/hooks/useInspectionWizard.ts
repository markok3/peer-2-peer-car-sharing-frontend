"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useImageUpload } from "@/features/media";
import { downscaleImage } from "@/lib/images/downscaleImage";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { AttachedPhoto } from "../models/AttachedPhoto";
import type { InspectionStage, InspectionStepName, PhotoSlot, TripInspection } from "../models/TripInspection";
import { wizardStepsFor, type WizardStepId } from "../models/WizardStep";
import { clearInspectionError } from "../store/inspectionsSlice";
import {
  selectInspection,
  selectInspectionsErrorMessage,
  selectInspectionsSaving,
} from "../store/inspectionsSelectors";
import { attachPhoto, completeInspection, openInspection } from "../store/inspectionsThunks";

const stepOf: Record<InspectionStepName, WizardStepId> = {
  EXTERIOR: "exterior",
  INTERIOR: "interior",
  DASHBOARD: "dashboard",
  DAMAGE: "damage",
};

/**
 * Where to resume: the guide for a new inspection, else the first step not done, then where the car was left (when
 * asked and not marked yet), else the review.
 */
function resumeStep(inspection: TripInspection): WizardStepId {
  if (inspection.status === "COMPLETED") return "review";
  if (inspection.photos.length === 0 && inspection.completedSteps.length === 0) return "guide";
  const open = (Object.keys(stepOf) as InspectionStepName[]).find(
    (step) => !inspection.completedSteps.includes(step),
  );
  if (open) return stepOf[open];
  return inspection.parkingSpotRequired && !inspection.parkingSpot ? "parking" : "review";
}

/**
 * The guided check-in or check-out: opens (or resumes) the inspection, walks through the photo guide, the outside,
 * the inside, the dashboard and damage, then a review. Photos are taken with the phone's camera, uploaded through
 * Media and attached at once, so leaving and coming back keeps them.
 */
export function useInspectionWizard(bookingId: string, stage: InspectionStage) {
  const dispatch = useAppDispatch();
  const inspection = useAppSelector((state) => selectInspection(state, bookingId, stage));
  const saving = useAppSelector(selectInspectionsSaving);
  const errorMessage = useAppSelector(selectInspectionsErrorMessage);
  const { upload } = useImageUpload("PUBLIC");
  const [openError, setOpenError] = useState<string | null>(null);
  const [current, setCurrent] = useState<WizardStepId | null>(null);
  const [busySlots, setBusySlots] = useState<PhotoSlot[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const opened = useRef(false);

  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    dispatch(clearInspectionError());
    dispatch(openInspection({ bookingId, stage }))
      .unwrap()
      .then((open) => setCurrent(resumeStep(open)))
      .catch((error: { message?: string }) => setOpenError(error?.message ?? "The inspection could not be opened."));
  }, [dispatch, bookingId, stage]);

  const parkingSpotRequired = inspection?.parkingSpotRequired ?? false;
  const wizardSteps = useMemo(() => wizardStepsFor(parkingSpotRequired), [parkingSpotRequired]);
  const index = current ? Math.max(wizardSteps.findIndex((step) => step.id === current), 0) : 0;
  const goTo = useCallback((step: WizardStepId) => {
    setPhotoError(null);
    setCurrent(step);
    window.scrollTo({ top: 0 });
  }, []);
  const goNext = useCallback(
    () => goTo(wizardSteps[Math.min(index + 1, wizardSteps.length - 1)].id),
    [goTo, index, wizardSteps],
  );
  const goBack = useCallback(() => goTo(wizardSteps[Math.max(index - 1, 0)].id), [goTo, index, wizardSteps]);

  /** Uploads a photo through Media; resolves with its image id, or null when it failed (the error is shown). */
  const uploadPhoto = useCallback(
    async (slot: PhotoSlot, file: File): Promise<string | null> => {
      setPhotoError(null);
      setBusySlots((slots) => [...slots, slot]);
      try {
        const [image] = await upload([await downscaleImage(file)]);
        if (!image) {
          setPhotoError("The photo could not be uploaded. Try again.");
          return null;
        }
        if (image.status === "REJECTED") {
          setPhotoError(image.rejectionReason ?? "That file is not a photo we can use. Take it again.");
          return null;
        }
        setPreviews((known) => ({ ...known, [image.id]: image.previewUrl }));
        return image.id;
      } finally {
        setBusySlots((slots) => {
          const at = slots.indexOf(slot);
          return at < 0 ? slots : [...slots.slice(0, at), ...slots.slice(at + 1)];
        });
      }
    },
    [upload],
  );

  /** Outside and inside: take the photo of one spot; it replaces the earlier one at once. */
  const takePhoto = useCallback(
    async (slot: PhotoSlot, file: File) => {
      const imageId = await uploadPhoto(slot, file);
      if (imageId) {
        await dispatch(attachPhoto({ bookingId, stage, slot, imageId }))
          .unwrap()
          .catch(() => undefined);
      }
    },
    [dispatch, uploadPhoto, bookingId, stage],
  );

  const urlOf = useCallback(
    (imageId: string): string | null =>
      inspection?.photos.find((photo) => photo.imageId === imageId)?.mediumUrl ?? previews[imageId] ?? null,
    [inspection, previews],
  );

  const photoIn = useCallback(
    (slot: PhotoSlot): AttachedPhoto | null => {
      const photo = inspection?.photos.find((candidate) => candidate.slot === slot);
      return photo ? { slot, imageId: photo.imageId, url: urlOf(photo.imageId) } : null;
    },
    [inspection, urlOf],
  );

  const steps = useMemo(
    () =>
      wizardSteps.map((step) => ({
        ...step,
        done:
          step.id === "guide"
            ? index > 0
            : step.id === "review"
              ? inspection?.status === "COMPLETED"
              : step.id === "parking"
                ? !!inspection?.parkingSpot
                : (inspection?.completedSteps ?? []).some((name) => stepOf[name] === step.id),
      })),
    [inspection, index, wizardSteps],
  );

  /** Completes the inspection (once), then starts or ends the trip. */
  const finish = useCallback(
    async (afterCompleted: () => Promise<unknown>) => {
      if (inspection?.status !== "COMPLETED") {
        await dispatch(completeInspection({ bookingId, stage })).unwrap();
      }
      await afterCompleted();
    },
    [dispatch, inspection, bookingId, stage],
  );

  return {
    bookingId,
    stage,
    inspection,
    ready: inspection !== null && current !== null,
    openError,
    current: wizardSteps[index],
    steps,
    stepNumber: index + 1,
    stepCount: wizardSteps.length,
    progress: Math.round((index / (wizardSteps.length - 1)) * 100),
    goTo,
    goNext,
    goBack,
    saving,
    errorMessage: photoError ?? errorMessage,
    camera: {
      isBusy: (slot: PhotoSlot) => busySlots.includes(slot),
      busy: busySlots.length > 0,
      takePhoto,
      uploadPhoto,
      photoIn,
      urlOf,
    },
    finish,
  };
}

export type InspectionWizardModel = ReturnType<typeof useInspectionWizard>;
