import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@/store/store";

const selectBooking = (state: RootState) => state.booking;

/** The renter cannot book yet (Booking's RenterCannotBookException): the message names the renter's id. */
const RENTER_CANNOT_BOOK = /cannot book/i;

/**
 * Selector factory (one per booking box): the box's state for one car. The latest booking and the error only count
 * for the car they are about. Backend messages are shown as they are, except where they are written for developers.
 */
export const makeSelectTripBooking = () =>
  createSelector(
    [selectBooking, (_state: RootState, listingId: string) => listingId],
    (booking, listingId) => {
      const error = booking.errorListingId === listingId ? booking.error : null;
      let errorMessage: string | null = null;
      if (error?.status === 401) {
        errorMessage = "Your session has ended. Log in again to book.";
      } else if (error && RENTER_CANNOT_BOOK.test(error.message)) {
        errorMessage =
          "You can book once your driver's license is verified and valid until the end of the trip.";
      } else if (error) {
        errorMessage = error.message || "We couldn't book this car. Please try again.";
      }
      return {
        busy: booking.busy,
        booked: booking.latest?.listingId === listingId ? booking.latest : null,
        error,
        errorMessage,
        sessionEnded: error?.status === 401,
      };
    },
  );
