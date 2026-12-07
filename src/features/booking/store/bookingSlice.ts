import { createSlice } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import type { Booking } from "../models/Booking";
import { bookCar } from "./bookingThunks";

export type BookingState = {
  /** The renter's latest booking from a car page, shown as confirmed in that car's booking box. */
  latest: Booking | null;
  busy: boolean;
  error: ApiError | null;
  /** The car the error is about, so another car page does not show it. */
  errorListingId: string | null;
};

const initialState: BookingState = { latest: null, busy: false, error: null, errorListingId: null };

export const bookingSlice = createSlice({
  name: "booking",
  initialState,
  reducers: {
    clearBookingError(state) {
      state.error = null;
      state.errorListingId = null;
    },
    /** "Book other dates": the booking box shows the form again. */
    clearLatestBooking(state) {
      state.latest = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bookCar.pending, (state) => {
        state.busy = true;
        state.error = null;
        state.errorListingId = null;
      })
      .addCase(bookCar.fulfilled, (state, action) => {
        state.busy = false;
        state.latest = action.payload;
      })
      .addCase(bookCar.rejected, (state, action) => {
        state.busy = false;
        state.errorListingId = action.meta.arg.listingId;
        state.error = action.payload ?? {
          status: 0,
          error: "Error",
          message: action.error.message ?? "Something went wrong.",
        };
      });
  },
});

export const { clearBookingError, clearLatestBooking } = bookingSlice.actions;
export const bookingReducer = bookingSlice.reducer;
