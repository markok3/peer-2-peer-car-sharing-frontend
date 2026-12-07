// Public API of the inspections feature (backend module `inspections`): the renter's check-in and check-out of the
// car (photos, dashboard, damage) and how the trip page shows them.
export { InspectionWizard } from "./components/InspectionWizard";
export { InspectionWizardSkeleton } from "./components/InspectionWizardSkeleton";
export { TripInspectionsCard } from "./components/TripInspectionsCard";
export { useTripInspections } from "./hooks/useTripInspections";
export type { InspectionStage, TripInspection } from "./models/TripInspection";
export { inspectionsReducer } from "./store/inspectionsSlice";
