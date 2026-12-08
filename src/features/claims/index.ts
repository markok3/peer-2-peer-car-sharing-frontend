// Public API of the claims feature (backend module `claims`): hosts claim repair costs after a trip, renters accept or
// dispute, our team decides disputed claims in the staff console (support v6, slice 3). Claims v2: every claim is in
// the resolution centre (`ResolutionCentreView`), still linked from its trip (`TripClaimCard`); the renter pays what
// they owe on the claim's page (the page puts in the payments feature's card through `renderPayment`).
export { ClaimView } from "./components/ClaimView";
export { ClaimViewSkeleton } from "./components/ClaimSkeletons";
export { FileClaimView } from "./components/FileClaimView";
export { ResolutionCentreView } from "./components/ResolutionCentreView";
export { TripClaimCard } from "./components/TripClaimCard";
export type { DamageClaim } from "./models/DamageClaim";
export type { ClaimSide } from "./models/ClaimSide";
export { claimsReducer } from "./store/claimsSlice";
