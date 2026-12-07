import type { FeatureCode } from "../models/ListingEnums";

/** Feature groups of the car page, in Turo's order (safety first). Every backend `Feature` is in exactly one group. */
export const featureGroups: { title: string; features: FeatureCode[] }[] = [
  { title: "Safety", features: ["REVERSING_CAMERA", "PARKING_SENSORS", "ISOFIX", "WINTER_TIRES"] },
  { title: "Device connectivity", features: ["APPLE_CARPLAY", "ANDROID_AUTO", "BLUETOOTH"] },
  { title: "Convenience", features: ["AIR_CONDITIONING", "CRUISE_CONTROL", "GPS", "HEATED_SEATS"] },
  { title: "Additional features", features: ["CHILD_SEAT", "PET_FRIENDLY", "ROOF_RACK", "SKI_RACK", "TOW_BAR"] },
];
