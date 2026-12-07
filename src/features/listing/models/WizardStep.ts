import type { ListingStepCode } from "./ListingEnums";

export type WizardStepId =
  | "car"
  | "profile-photo"
  | "mobile-number"
  | "drivers-license"
  | "goals"
  | "monthly-trips"
  | "availability"
  | "vehicle-details"
  | "photos"
  | "payout"
  | "safety"
  | "submit";

/**
 * A step of "List your car". Steps about the car belong to the listing (backend Listing module); steps about the
 * host belong to the host account (backend Hosts module) and are done once, so hosts who are already active skip
 * them.
 */
export type WizardStep = {
  id: WizardStepId;
  title: string;
  owner: "listing" | "host" | "submit";
  /** The listing step it saves, for listing steps. */
  listingStep?: ListingStepCode;
  optional?: boolean;
};

/** Turo's order: the car first, then the host, the car's details, payout, standards and submit. */
export const wizardSteps: WizardStep[] = [
  { id: "car", title: "Your car", owner: "listing", listingStep: "CAR" },
  { id: "profile-photo", title: "Profile photo", owner: "host" },
  { id: "mobile-number", title: "Mobile number", owner: "host" },
  { id: "drivers-license", title: "Driver's license", owner: "host" },
  { id: "goals", title: "Your goals", owner: "listing", listingStep: "GOALS", optional: true },
  { id: "monthly-trips", title: "Monthly trips", owner: "listing", listingStep: "MONTHLY_TRIPS", optional: true },
  { id: "availability", title: "Car availability", owner: "listing", listingStep: "AVAILABILITY" },
  { id: "vehicle-details", title: "Vehicle details", owner: "listing", listingStep: "VEHICLE_DETAILS" },
  { id: "photos", title: "Car photos", owner: "listing", listingStep: "PHOTOS" },
  { id: "payout", title: "Payout", owner: "host" },
  { id: "safety", title: "Safety & quality standards", owner: "listing", listingStep: "SAFETY_STANDARDS" },
  { id: "submit", title: "Submit your listing", owner: "submit" },
];
