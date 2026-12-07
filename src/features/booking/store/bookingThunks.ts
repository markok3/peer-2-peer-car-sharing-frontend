import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as bookingApi from "../api/bookingApi";
import * as calendarApi from "../api/calendarApi";
import type { BlockDatesRequest, HostCar } from "../models/HostCalendar";
import type { CancelBookingRequest } from "../models/CancelBookingRequest";
import type { CreateBookingRequest } from "../models/CreateBookingRequest";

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

/** Books instantly or sends a request (checkout). */
export const bookCar = apiThunk("booking/bookCar", (request: CreateBookingRequest) =>
  unwrap(bookingApi.createBooking(request)),
);

/** Greyed-out days of a car's booking box; `to` is exclusive. */
export const loadUnavailablePeriods = apiThunk(
  "booking/loadUnavailablePeriods",
  (arg: { listingId: string; from: string; to: string }) =>
    unwrap(calendarApi.getUnavailablePeriods(arg.listingId, arg.from, arg.to)),
);

export const loadTrip = apiThunk("booking/loadTrip", (bookingId: string) => unwrap(bookingApi.getBooking(bookingId)));

/** The renter's trips (renter site) or the host's (host portal). */
export const loadMyTrips = apiThunk("booking/loadMyTrips", (role: "RENTER" | "HOST") =>
  unwrap(bookingApi.getMyBookings(role)),
);

export const acceptRequest = apiThunk("booking/acceptRequest", (bookingId: string) =>
  unwrap(bookingApi.acceptRequest(bookingId)),
);

export const declineRequest = apiThunk("booking/declineRequest", (arg: { bookingId: string; message: string | null }) =>
  unwrap(bookingApi.declineRequest(arg.bookingId, arg.message)),
);

export const startTrip = apiThunk("booking/startTrip", (bookingId: string) => unwrap(bookingApi.startTrip(bookingId)));

export const endTrip = apiThunk("booking/endTrip", (bookingId: string) => unwrap(bookingApi.endTrip(bookingId)));

/** Cancels a confirmed trip; the host's calendar frees its days. */
export const cancelTrip = apiThunk("booking/cancelTrip", (arg: { bookingId: string; request: CancelBookingRequest }) =>
  unwrap(bookingApi.cancelBooking(arg.bookingId, arg.request)),
);

export const loadHostCars = apiThunk<void, HostCar[]>("booking/loadHostCars", () => unwrap(calendarApi.getHostCars()));

/** One car's calendar for a window of days; `to` is exclusive. */
export const loadHostCalendar = apiThunk(
  "booking/loadHostCalendar",
  (arg: { listingId: string; from: string; to: string }) =>
    unwrap(calendarApi.getHostCalendar(arg.listingId, arg.from, arg.to)),
);

export const blockDates = apiThunk(
  "booking/blockDates",
  (arg: { listingId: string; request: BlockDatesRequest }) => unwrap(calendarApi.blockDates(arg.listingId, arg.request)),
);

export const unblockDates = apiThunk("booking/unblockDates", (arg: { listingId: string; blockId: string }) =>
  unwrap(calendarApi.unblockDates(arg.listingId, arg.blockId)),
);
