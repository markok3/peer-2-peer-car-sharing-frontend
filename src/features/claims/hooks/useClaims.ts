"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { ClaimListKey } from "../models/claimFormat";
import { isClaimOpen } from "../models/ClaimStatus";
import { selectClaimEntry, selectClaimList, selectFilingOptions } from "../store/claimsSelectors";
import { loadClaim, loadClaimList, loadFilingOptions } from "../store/claimsThunks";

/** One claim, loaded when the page opens. */
export function useClaim(claimId: string) {
  const dispatch = useAppDispatch();
  const entry = useAppSelector((state) => selectClaimEntry(state, claimId));
  const load = useCallback(() => void dispatch(loadClaim(claimId)), [dispatch, claimId]);
  useEffect(load, [load]);
  return {
    claim: entry?.claim ?? null,
    loading: !entry?.claim && entry?.status !== "failed",
    failed: entry?.status === "failed" && !entry.claim,
    notFound: entry?.error?.status === 404 || entry?.error?.status === 403,
    errorMessage: entry?.error?.message ?? null,
    retry: load,
  };
}

/** A list of claims (loaded each time it is shown): open ones first, then the rest, newest first. */
export function useClaimList(key: ClaimListKey) {
  const dispatch = useAppDispatch();
  const entry = useAppSelector((state) => selectClaimList(state, key));
  const load = useCallback(() => void dispatch(loadClaimList(key)), [dispatch, key]);
  useEffect(load, [load]);
  const claims = entry?.claims ?? [];
  return {
    claims,
    open: claims.filter((claim) => isClaimOpen(claim.status)),
    done: claims.filter((claim) => !isClaimOpen(claim.status)),
    loading: !entry?.claims && entry?.status !== "failed",
    failed: entry?.status === "failed" && !entry.claims,
    errorMessage: entry?.error?.message ?? null,
    retry: load,
  };
}

/** Host: whether a claim can be filed for this trip now, and the damage the renter reported. */
export function useFilingOptions(bookingId: string) {
  const dispatch = useAppDispatch();
  const entry = useAppSelector((state) => selectFilingOptions(state, bookingId));
  const load = useCallback(() => void dispatch(loadFilingOptions(bookingId)), [dispatch, bookingId]);
  useEffect(load, [load]);
  return {
    options: entry?.options ?? null,
    loading: !entry?.options && entry?.status !== "failed",
    failed: entry?.status === "failed" && !entry.options,
    notFound: entry?.error?.status === 404 || entry?.error?.status === 403,
    errorMessage: entry?.error?.message ?? null,
    retry: load,
  };
}
