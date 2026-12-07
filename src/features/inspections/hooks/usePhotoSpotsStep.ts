"use client";

import { useState } from "react";
import { exteriorSpots, interiorSpots } from "../models/inspectionGuide";
import type { PhotoSlot } from "../models/TripInspection";
import type { InspectionWizardModel } from "./useInspectionWizard";

/**
 * Steps "Outside" and "Inside": each photo is saved as soon as it is taken; Continue checks that all are there and
 * names the missing ones.
 */
export function usePhotoSpotsStep(wizard: InspectionWizardModel, part: "exterior" | "interior") {
  const [showMissing, setShowMissing] = useState(false);
  const spots = (part === "exterior" ? exteriorSpots : interiorSpots).map((spot) => ({
    ...spot,
    photo: wizard.camera.photoIn(spot.slot),
    busy: wizard.camera.isBusy(spot.slot),
  }));
  const missing = spots.filter((spot) => !spot.photo).map((spot) => spot.title.toLowerCase());

  return {
    spots,
    showMissing,
    missingMessage: showMissing && missing.length > 0 ? `Still missing: ${missing.join(", ")}.` : null,
    take: (slot: PhotoSlot, file: File) => wizard.camera.takePhoto(slot, file),
    submit: () => {
      if (missing.length > 0) {
        setShowMissing(true);
        return;
      }
      wizard.goNext();
    },
  };
}
