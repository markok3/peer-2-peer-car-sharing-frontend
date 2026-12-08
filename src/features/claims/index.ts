// Public API of the claims feature (backend module `claims`): hosts claim repair costs after a trip, renters accept or
// dispute, our team decides disputed claims in the staff console (support v6, slice 3). Claims are shown only from
// the trip they belong to (`TripClaimCard` on the trip page, then the claim's page): there is no list of claims.
export { ClaimView } from "./components/ClaimView";
export { ClaimViewSkeleton } from "./components/ClaimSkeletons";
export { FileClaimView } from "./components/FileClaimView";
export { TripClaimCard } from "./components/TripClaimCard";
export type { ClaimSide } from "./models/ClaimSide";
export { claimsReducer } from "./store/claimsSlice";
