import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as carDamagesApi from "../api/carDamagesApi";
import * as inspectionsApi from "../api/inspectionsApi";
import type { InspectionStage, PhotoSlot } from "../models/TripInspection";

/** Wraps a server action into a thunk that rejects with the API error. */
function apiThunk<Arg, Result>(type: string, call: (arg: Arg) => Promise<Result>) {
  return createAppAsyncThunk(type, async (arg: Arg, { rejectWithValue }) => {
    try {
      return await call(arg);
    } catch (error) {
      return rejectWithValue(error as ApiError);
    }
  });
}

type StageArg = { bookingId: string; stage: InspectionStage };

/** A trip's check-in and check-out, for its trip page (renter or host). */
export const loadTripInspections = apiThunk("inspections/loadTripInspections", (bookingId: string) =>
  unwrap(inspectionsApi.getTripInspections(bookingId)),
);

/** Opens the check-in or check-out, or resumes the one already open. */
export const openInspection = apiThunk("inspections/openInspection", ({ bookingId, stage }: StageArg) =>
  unwrap(inspectionsApi.openInspection(bookingId, stage)),
);

export const attachPhoto = apiThunk(
  "inspections/attachPhoto",
  ({ bookingId, stage, slot, imageId }: StageArg & { slot: PhotoSlot; imageId: string }) =>
    unwrap(inspectionsApi.attachPhoto(bookingId, stage, slot, imageId)),
);

export const recordDashboard = apiThunk(
  "inspections/recordDashboard",
  ({ bookingId, stage, ...body }: StageArg & { imageId: string; odometerKm: number; fuelLevelEighths: number }) =>
    unwrap(inspectionsApi.recordDashboard(bookingId, stage, body)),
);

export const reportDamage = apiThunk(
  "inspections/reportDamage",
  ({
    bookingId,
    stage,
    ...body
  }: StageArg & {
    damageFound: boolean;
    stillThereIds: string[];
    newDamages: { description: string | null; imageIds: string[] }[];
  }) =>
    unwrap(inspectionsApi.reportDamage(bookingId, stage, body)),
);

export const markParkingSpot = apiThunk(
  "inspections/markParkingSpot",
  ({
    bookingId,
    stage,
    ...body
  }: StageArg & { latitude: number; longitude: number; note: string | null; imageId: string | null }) =>
    unwrap(inspectionsApi.markParkingSpot(bookingId, stage, body)),
);

export const completeInspection = apiThunk("inspections/completeInspection", ({ bookingId, stage }: StageArg) =>
  unwrap(inspectionsApi.completeInspection(bookingId, stage)),
);

/** A car's known damage: the damage step and the car page. */
export const loadKnownDamage = apiThunk("inspections/loadKnownDamage", (listingId: string) =>
  unwrap(carDamagesApi.getKnownDamage(listingId)),
);

/** A car's whole damage register, for its host. */
export const loadDamageHistory = apiThunk("inspections/loadDamageHistory", (listingId: string) =>
  unwrap(carDamagesApi.getDamageHistory(listingId)),
);

export const repairDamage = apiThunk(
  "inspections/repairDamage",
  ({ damageId, note }: { damageId: string; note: string | null }) => unwrap(carDamagesApi.repairDamage(damageId, note)),
);
