import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@/store/store";
import type { InspectionStage } from "../models/TripInspection";
import { inspectionKey } from "./inspectionsSlice";

const selectByKey = (state: RootState) => state.inspections.byKey;

export const selectInspectionsSaving = (state: RootState) => state.inspections.saving;
export const selectInspectionsError = (state: RootState) => state.inspections.error;
export const selectInspectionsErrorMessage = (state: RootState) => state.inspections.error?.message ?? null;

export const selectInspection = (state: RootState, bookingId: string, stage: InspectionStage) =>
  state.inspections.byKey[inspectionKey(bookingId, stage)] ?? null;

export const selectTripInspectionsStatus = (state: RootState, bookingId: string) =>
  state.inspections.tripStatus[bookingId] ?? "idle";

/** A trip's check-in and check-out (null when not opened). */
export const makeSelectTripInspections = () =>
  createSelector(
    [selectByKey, (_state: RootState, bookingId: string) => bookingId],
    (byKey, bookingId) => ({
      checkIn: byKey[inspectionKey(bookingId, "CHECK_IN")] ?? null,
      checkOut: byKey[inspectionKey(bookingId, "CHECK_OUT")] ?? null,
    }),
  );
