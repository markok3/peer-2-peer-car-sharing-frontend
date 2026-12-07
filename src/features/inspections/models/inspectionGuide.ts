import type { InspectionStage, PhotoSlot } from "./TripInspection";

/** A photo the renter takes, with the tip shown on its tile. */
export type PhotoSpot = { slot: PhotoSlot; title: string; tip: string };

export const exteriorSpots: PhotoSpot[] = [
  { slot: "FRONT", title: "Front", tip: "Stand a few steps in front, the whole bumper and both lights in frame." },
  { slot: "LEFT", title: "Left side", tip: "Step back until both wheels on the driver's side fit." },
  { slot: "BACK", title: "Back", tip: "The whole back: bumper, lights and number plate." },
  { slot: "RIGHT", title: "Right side", tip: "Step back until both wheels on the passenger side fit." },
];

export const interiorSpots: PhotoSpot[] = [
  { slot: "INTERIOR_FRONT", title: "Front seats", tip: "From the open driver's door: seats, floor and centre console." },
  { slot: "INTERIOR_BACK", title: "Back seats", tip: "From a back door: the back seats and the floor." },
  { slot: "TRUNK", title: "Trunk", tip: "Open the trunk: the floor, the sides and the spare wheel cover." },
];

export const dashboardSpot: PhotoSpot = {
  slot: "DASHBOARD",
  title: "Dashboard",
  tip: "Ignition on, so the odometer and the fuel gauge are lit and readable.",
};

/** Check-out of a delivered trip: a photo of where the car is parked (required at an airport). */
export const parkingPhotoSpot: PhotoSpot = {
  slot: "PARKING",
  title: "Where the car is parked",
  tip: "The car and what tells the spot: the level and space number, a sign or the building behind it.",
};

/** Tips on the guide screen before the first photo. */
export const photoTips = [
  "Photograph in good light. Turn on a light or move the car if it is dark.",
  "Hold the phone sideways (landscape) and step back so the whole side fits.",
  "Eight photos: the four sides, the front seats, the back seats, the trunk and the dashboard.",
  "Get close to any scratch or dent you notice. You report those at the end.",
];

/** Fuel gauge marks for the fuel level slider (eighths of a tank). */
export const fuelMarks: { eighths: number; label: string }[] = [
  { eighths: 0, label: "E" },
  { eighths: 2, label: "¼" },
  { eighths: 4, label: "½" },
  { eighths: 6, label: "¾" },
  { eighths: 8, label: "F" },
];

export function fuelLabel(eighths: number): string {
  if (eighths === 0) return "Empty";
  if (eighths === 8) return "Full";
  const quarters: Record<number, string> = { 2: "1/4", 4: "1/2", 6: "3/4" };
  return quarters[eighths] ? `${quarters[eighths]} tank` : `${eighths}/8 tank`;
}

/** The stage in a URL (`check-in`, `check-out`) and back. */
export const stagePath = (stage: InspectionStage) => (stage === "CHECK_IN" ? "check-in" : "check-out");

/** The slot in a URL (`interior-front`). */
export const slotPath = (slot: PhotoSlot) => slot.toLowerCase().replace("_", "-");

export const stageNames: Record<InspectionStage, { title: string; noun: string; finish: string }> = {
  CHECK_IN: { title: "Check-in", noun: "check-in", finish: "Finish check-in and start trip" },
  CHECK_OUT: { title: "Check-out", noun: "check-out", finish: "Finish check-out and end trip" },
};
