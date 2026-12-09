import { createSlice, isFulfilled, isPending, isRejected } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import type { CarDamage } from "../models/CarDamage";
import type { TripInspection } from "../models/TripInspection";
import {
  attachPhoto,
  completeInspection,
  loadDamageHistory,
  loadKnownDamage,
  loadTripInspections,
  openInspection,
  recordDashboard,
  repairDamage,
  reportDamage,
  markParkingSpot,
} from "./inspectionsThunks";

type Loadable = "idle" | "loading" | "loaded" | "failed";

export type InspectionsState = {
  /** Every inspection seen, by `${bookingId}:${stage}`. */
  byKey: Record<string, TripInspection>;
  /** Whether a trip's inspections were loaded (trip page), by booking id. */
  tripStatus: Record<string, Loadable>;
  /** Each car's known damage (not repaired), by listing id. */
  knownDamage: Record<string, CarDamage[]>;
  /** Cars whose known damage could not be loaded, by listing id. */
  knownDamageFailed: Record<string, boolean>;
  /** Each car's whole damage register, for its host, by listing id. */
  damageHistory: Record<string, CarDamage[]>;
  damageHistoryStatus: Record<string, Loadable>;
  /** A step is being saved. */
  saving: boolean;
  /** The latest error of a load or a change. */
  error: ApiError | null;
};

const initialState: InspectionsState = {
  byKey: {},
  tripStatus: {},
  knownDamage: {},
  knownDamageFailed: {},
  damageHistory: {},
  damageHistoryStatus: {},
  saving: false,
  error: null,
};

export const inspectionKey = (bookingId: string, stage: TripInspection["stage"]) => `${bookingId}:${stage}`;

const changes = [
  openInspection,
  attachPhoto,
  recordDashboard,
  reportDamage,
  markParkingSpot,
  completeInspection,
] as const;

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
      .addCase(loadKnownDamage.pending, (state, action) => {
        delete state.knownDamageFailed[action.meta.arg];
      })
      .addCase(loadKnownDamage.fulfilled, (state, action) => {
        state.knownDamage[action.meta.arg] = action.payload;
      })
      .addCase(loadKnownDamage.rejected, (state, action) => {
        state.knownDamageFailed[action.meta.arg] = true;
      })
      .addCase(loadDamageHistory.pending, (state, action) => {
        state.damageHistoryStatus[action.meta.arg] = "loading";
      })
      .addCase(loadDamageHistory.fulfilled, (state, action) => {
        state.damageHistoryStatus[action.meta.arg] = "loaded";
        state.damageHistory[action.meta.arg] = action.payload;
      })
      .addCase(loadDamageHistory.rejected, (state, action) => {
        state.damageHistoryStatus[action.meta.arg] = "failed";
        state.error = toError(action.payload, action.error.message);
      })
      .addCase(repairDamage.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(repairDamage.fulfilled, (state, action) => {
        state.saving = false;
        const repaired = action.payload;
        const history = state.damageHistory[repaired.listingId];
        if (history) {
          state.damageHistory[repaired.listingId] = history.map((damage) =>
            damage.id === repaired.id ? repaired : damage,
          );
        }
        const known = state.knownDamage[repaired.listingId];
        if (known) {
          state.knownDamage[repaired.listingId] = known.filter((damage) => damage.id !== repaired.id);
        }
      })
      .addCase(repairDamage.rejected, (state, action) => {
        state.saving = false;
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
