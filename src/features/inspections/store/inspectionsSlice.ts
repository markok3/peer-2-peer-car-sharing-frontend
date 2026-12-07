import { createSlice, isFulfilled, isPending, isRejected } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import type { TripInspection } from "../models/TripInspection";
import {
  attachPhoto,
  completeInspection,
  loadTripInspections,
  openInspection,
  recordDashboard,
  reportDamage,
} from "./inspectionsThunks";

type Loadable = "idle" | "loading" | "loaded" | "failed";

export type InspectionsState = {
  /** Every inspection seen, by `${bookingId}:${stage}`. */
  byKey: Record<string, TripInspection>;
  /** Whether a trip's inspections were loaded (trip page), by booking id. */
  tripStatus: Record<string, Loadable>;
  /** A step is being saved. */
  saving: boolean;
  /** The latest error of a load or a change. */
  error: ApiError | null;
};

const initialState: InspectionsState = {
  byKey: {},
  tripStatus: {},
  saving: false,
  error: null,
};

export const inspectionKey = (bookingId: string, stage: TripInspection["stage"]) => `${bookingId}:${stage}`;

const changes = [openInspection, attachPhoto, recordDashboard, reportDamage, completeInspection] as const;

const toError = (payload: ApiError | undefined, message: string | undefined): ApiError =>
  payload ?? { status: 0, error: "Error", message: message ?? "Something went wrong." };

const inspectionsSlice = createSlice({
  name: "inspections",
  initialState,
  reducers: {
    clearInspectionError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadTripInspections.pending, (state, action) => {
        state.tripStatus[action.meta.arg] = "loading";
      })
      .addCase(loadTripInspections.fulfilled, (state, action) => {
        state.tripStatus[action.meta.arg] = "loaded";
        action.payload.forEach((inspection) => {
          state.byKey[inspectionKey(inspection.bookingId, inspection.stage)] = inspection;
        });
      })
      .addCase(loadTripInspections.rejected, (state, action) => {
        state.tripStatus[action.meta.arg] = "failed";
        state.error = toError(action.payload, action.error.message);
      })
      .addMatcher(isPending(...changes), (state) => {
        state.saving = true;
        state.error = null;
      })
      .addMatcher(isFulfilled(...changes), (state, action) => {
        state.saving = false;
        state.byKey[inspectionKey(action.payload.bookingId, action.payload.stage)] = action.payload;
      })
      .addMatcher(isRejected(...changes), (state, action) => {
        state.saving = false;
        state.error = toError(action.payload, action.error.message);
      });
  },
});

export const { clearInspectionError } = inspectionsSlice.actions;
export const inspectionsReducer = inspectionsSlice.reducer;
