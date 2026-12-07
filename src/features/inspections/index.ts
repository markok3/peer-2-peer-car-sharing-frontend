// Public API of the inspections feature (backend module `inspections`): the renter's check-in and check-out of the
// car (photos, dashboard, damage) and how the trip page shows them, and each car's damage register (known damage on
// the car page, the host's register where damage is marked as repaired).
export { CarDamageRegister } from "./components/CarDamageRegister";
export { InspectionWizard } from "./components/InspectionWizard";
export { InspectionWizardSkeleton } from "./components/InspectionWizardSkeleton";
export { KnownDamageSection } from "./components/KnownDamageSection";
export { TripInspectionsCard } from "./components/TripInspectionsCard";
export { useTripInspections } from "./hooks/useTripInspections";
export type { InspectionStage, TripInspection } from "./models/TripInspection";
export { inspectionsReducer } from "./store/inspectionsSlice";
export type { CarDamage } from "./models/CarDamage";
