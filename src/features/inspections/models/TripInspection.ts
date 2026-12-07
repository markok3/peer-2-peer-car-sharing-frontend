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
  | "DAMAGE"
  /** Delivery v1: where the renter left a delivered car at check-out. */
  | "PARKING";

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

/** Backend `NewDamageResponse`: a damage the renter found; its photos are among the inspection's photos. */
export type NewDamage = { damageId: string; description: string | null; imageIds: string[] };

/** Backend `ParkingSpotResponse`: where the renter left a delivered car; its photo is the `PARKING` photo. */
export type ParkingSpot = { latitude: number; longitude: number; note: string | null };

/** Backend `TripInspectionResponse`: a trip's check-in or check-out. */
export type TripInspection = {
  id: string;
  bookingId: string;
  /** The car; null on inspections opened before the damage register. */
  listingId: string | null;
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
  /** Known damage of the car (register ids) the renter confirmed is still there. */
  stillThereIds: string[];
  /** Damage that was not known; it enters the car's register when the inspection is completed. */
  newDamages: NewDamage[];
  completedSteps: InspectionStepName[];
  /** What is still missing, in words for the renter. */
  missing: string[];
  /** Delivery v1: the check-out of a delivered trip asks where the car was left. */
  parkingSpotRequired: boolean;
  /** An airport return also needs a photo of the spot. */
  parkingPhotoRequired: boolean;
  parkingSpot: ParkingSpot | null;
  startedAt: string;
  completedAt: string | null;
};
