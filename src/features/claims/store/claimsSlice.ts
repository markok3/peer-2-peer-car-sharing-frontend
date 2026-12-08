import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import type { ClaimListKey } from "../models/claimFormat";
import type { ClaimSummary } from "../models/ClaimSummary";
import type { DamageClaim } from "../models/DamageClaim";
import type { FilingOptions } from "../models/FilingOptions";
import {
  answerClaim,
  commentOnClaim,
  fileClaim,
  loadClaim,
  loadClaimList,
  loadFilingOptions,
  withdrawClaim,
} from "./claimsThunks";

type Loadable = "idle" | "loading" | "loaded" | "failed";

type ClaimEntry = { claim: DamageClaim | null; status: Loadable; error: ApiError | null };
type ListEntry = { claims: ClaimSummary[] | null; status: Loadable; error: ApiError | null };
type FilingEntry = { options: FilingOptions | null; status: Loadable; error: ApiError | null };

export type ClaimsState = {
  claims: Record<string, ClaimEntry>;
  lists: Partial<Record<ClaimListKey, ListEntry>>;
  filing: Record<string, FilingEntry>;
};

const initialState: ClaimsState = { claims: {}, lists: {}, filing: {} };

const toError = (payload: ApiError | undefined, message: string | undefined): ApiError =>
  payload ?? { status: 0, error: "Error", message: message ?? "Something went wrong." };

/** A changed claim: shown at once on its page; lists are loaded again when next shown. */
function storeClaim(state: ClaimsState, { payload }: PayloadAction<DamageClaim>) {
  state.claims[payload.id] = { claim: payload, status: "loaded", error: null };
  state.lists = {};
  delete state.filing[payload.bookingId];
}

const claimsSlice = createSlice({
  name: "claims",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadClaimList.pending, (state, { meta }) => {
        const entry = state.lists[meta.arg];
        state.lists[meta.arg] = { claims: entry?.claims ?? null, status: "loading", error: null };
      })
      .addCase(loadClaimList.fulfilled, (state, { payload, meta }) => {
        state.lists[meta.arg] = { claims: payload, status: "loaded", error: null };
      })
      .addCase(loadClaimList.rejected, (state, { payload, error, meta }) => {
        const entry = state.lists[meta.arg];
        state.lists[meta.arg] = { claims: entry?.claims ?? null, status: "failed", error: toError(payload, error.message) };
      })
      .addCase(loadClaim.pending, (state, { meta }) => {
        const entry = state.claims[meta.arg];
        state.claims[meta.arg] = { claim: entry?.claim ?? null, status: "loading", error: null };
      })
      .addCase(loadClaim.fulfilled, (state, { payload, meta }) => {
        state.claims[meta.arg] = { claim: payload, status: "loaded", error: null };
      })
      .addCase(loadClaim.rejected, (state, { payload, error, meta }) => {
        const entry = state.claims[meta.arg];
        state.claims[meta.arg] = { claim: entry?.claim ?? null, status: "failed", error: toError(payload, error.message) };
      })
      .addCase(loadFilingOptions.pending, (state, { meta }) => {
        const entry = state.filing[meta.arg];
        state.filing[meta.arg] = { options: entry?.options ?? null, status: "loading", error: null };
      })
      .addCase(loadFilingOptions.fulfilled, (state, { payload, meta }) => {
        state.filing[meta.arg] = { options: payload, status: "loaded", error: null };
      })
      .addCase(loadFilingOptions.rejected, (state, { payload, error, meta }) => {
        const entry = state.filing[meta.arg];
        state.filing[meta.arg] = { options: entry?.options ?? null, status: "failed", error: toError(payload, error.message) };
      })
      .addCase(fileClaim.fulfilled, storeClaim)
      .addCase(answerClaim.fulfilled, storeClaim)
      .addCase(commentOnClaim.fulfilled, storeClaim)
      .addCase(withdrawClaim.fulfilled, storeClaim);
  },
});

export const claimsReducer = claimsSlice.reducer;
