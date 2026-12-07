import { createSlice, isFulfilled, isPending, isRejected } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import type { Booking } from "../models/Booking";
import type { HostCalendar, HostCar } from "../models/HostCalendar";
import type { UnavailablePeriod } from "../models/UnavailablePeriod";
import {
  acceptEarlyReturn,
  acceptRequest,
  blockDates,
  bookCar,
  cancelTrip,
  declineEarlyReturn,
  declineRequest,
  endTrip,
  loadHostCalendar,
  loadHostCars,
  loadMyTrips,
  loadTrip,
  loadUnavailablePeriods,
  requestEarlyReturn,
  startTrip,
  unblockDates,
  withdrawEarlyReturn,
} from "./bookingThunks";

type Loadable = "idle" | "loading" | "loaded" | "failed";

export type BookingState = {
  /** Every trip seen, by id (trip pages, lists, checkout's result). */
  trips: Record<string, Booking>;
  /** Ids of the logged-in account's trips, newest pick-up first; null until loaded. */
  myTripIds: string[] | null;
  myTripsStatus: Loadable;
  /** Greyed-out days per car (booking box). */
  unavailable: Record<string, UnavailablePeriod[]>;
  hostCars: HostCar[] | null;
  hostCarsStatus: Loadable;
  /** The host calendar on screen. */
  hostCalendar: HostCalendar | null;
  hostCalendarStatus: Loadable;
  /** A change is being saved (booking, accept, decline, start, end, block, unblock). */
  saving: boolean;
  /** The latest error of a load or a change. */
  error: ApiError | null;
};

const initialState: BookingState = {
  trips: {},
  myTripIds: null,
  myTripsStatus: "idle",
  unavailable: {},
  hostCars: null,
  hostCarsStatus: "idle",
  hostCalendar: null,
  hostCalendarStatus: "idle",
  saving: false,
  error: null,
};

const tripChanges = [
  bookCar,
  acceptRequest,
  declineRequest,
  startTrip,
  endTrip,
  cancelTrip,
  requestEarlyReturn,
  withdrawEarlyReturn,
  acceptEarlyReturn,
  declineEarlyReturn,
] as const;
const changes = [...tripChanges, blockDates, unblockDates] as const;

const toError = (payload: ApiError | undefined, message: string | undefined): ApiError =>
  payload ?? { status: 0, error: "Error", message: message ?? "Something went wrong." };

export const bookingSlice = createSlice({
  name: "booking",
  initialState,
  reducers: {
    clearBookingError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadUnavailablePeriods.fulfilled, (state, action) => {
        state.unavailable[action.meta.arg.listingId] = action.payload;
      })
      .addCase(loadTrip.fulfilled, (state, action) => {
        state.trips[action.payload.id] = action.payload;
      })
      .addCase(loadTrip.rejected, (state, action) => {
        state.error = toError(action.payload, action.error.message);
      })
      .addCase(loadMyTrips.pending, (state) => {
        state.myTripsStatus = state.myTripIds ? "loaded" : "loading";
      })
      .addCase(loadMyTrips.fulfilled, (state, action) => {
        state.myTripsStatus = "loaded";
        state.myTripIds = action.payload.map((trip) => trip.id);
        action.payload.forEach((trip) => {
          state.trips[trip.id] = trip;
        });
      })
      .addCase(loadMyTrips.rejected, (state, action) => {
        state.myTripsStatus = "failed";
        state.error = toError(action.payload, action.error.message);
      })
      .addCase(loadHostCars.pending, (state) => {
        state.hostCarsStatus = state.hostCars ? "loaded" : "loading";
      })
      .addCase(loadHostCars.fulfilled, (state, action) => {
        state.hostCarsStatus = "loaded";
        state.hostCars = action.payload;
      })
      .addCase(loadHostCars.rejected, (state, action) => {
        state.hostCarsStatus = "failed";
        state.error = toError(action.payload, action.error.message);
      })
      .addCase(loadHostCalendar.pending, (state, action) => {
        const same = state.hostCalendar?.listingId === action.meta.arg.listingId;
        state.hostCalendarStatus = same ? "loaded" : "loading";
        if (!same) state.hostCalendar = null;
      })
      .addCase(loadHostCalendar.fulfilled, (state, action) => {
        state.hostCalendarStatus = "loaded";
        state.hostCalendar = action.payload;
      })
      .addCase(loadHostCalendar.rejected, (state, action) => {
        state.hostCalendarStatus = "failed";
        state.error = toError(action.payload, action.error.message);
      })
      .addMatcher(isPending(...changes), (state) => {
        state.saving = true;
        state.error = null;
      })
      .addMatcher(isFulfilled(...tripChanges), (state, action) => {
        state.saving = false;
        state.trips[action.payload.id] = action.payload;
      })
      .addMatcher(isFulfilled(blockDates, unblockDates), (state) => {
        state.saving = false;
      })
      .addMatcher(isRejected(...changes), (state, action) => {
        state.saving = false;
        state.error = toError(action.payload as ApiError | undefined, action.error.message);
      });
  },
});

export const { clearBookingError } = bookingSlice.actions;
export const bookingReducer = bookingSlice.reducer;
