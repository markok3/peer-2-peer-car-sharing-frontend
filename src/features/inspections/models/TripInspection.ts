/** Backend `InspectionStage`: at pick-up, before the trip starts, or at return, before it ends. */
export type InspectionStage = "CHECK_IN" | "CHECK_OUT";

/** Backend `PhotoSlot`: what a photo of an inspection shows. */
export type PhotoSlot =
  | "FRONT"
  | "LEFT"
  | "BACK"
  | "RIGHT"
  | "INTERIOR_FRONT"
  | "INTERIOR_BACK"
  | "TRUNK"
  | "DASHBOARD"
  | "DAMAGE";

/** Backend `InspectionStep`, in flow order. */
export type InspectionStepName = "EXTERIOR" | "INTERIOR" | "DASHBOARD" | "DAMAGE";

/** Backend `InspectionPhotoResponse`. The URLs are null while Media is still processing the image. */
export type InspectionPhoto = {
  slot: PhotoSlot;
  imageId: string;
  processed: boolean;
  thumbnailUrl: string | null;
  mediumUrl: string | null;
  largeUrl: string | null;
};

/** Backend `TripInspectionResponse`: a trip's check-in or check-out. */
export type TripInspection = {
  id: string;
  bookingId: string;
  stage: InspectionStage;
  status: "IN_PROGRESS" | "COMPLETED";
  photos: InspectionPhoto[];
  odometerKm: number | null;
  /** Eighths of a tank: 0 empty, 4 half, 8 full. */
  fuelLevelEighths: number | null;
  /** Check-out only: the odometer at pick-up, the lowest reading allowed. */
  odometerAtPickUpKm: number | null;
  /** Null until the damage step is answered. */
  damageFound: boolean | null;
  damageDescription: string | null;
  completedSteps: InspectionStepName[];
  /** What is still missing, in words for the renter. */
  missing: string[];
  startedAt: string;
  completedAt: string | null;
};
