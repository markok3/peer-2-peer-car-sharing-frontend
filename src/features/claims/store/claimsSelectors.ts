import type { RootState } from "@/store/store";
import type { ClaimListKey } from "../models/claimFormat";

export const selectClaimEntry = (state: RootState, claimId: string) => state.claims.claims[claimId];
export const selectClaimList = (state: RootState, key: ClaimListKey) => state.claims.lists[key];
export const selectFilingOptions = (state: RootState, bookingId: string) => state.claims.filing[bookingId];
