import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@/store/store";
import type { Booking } from "../models/Booking";
import { ACTIVE_STATUSES } from "../models/bookingStatus";

const selectBooking = (state: RootState) => state.booking;
const selectTrips = (state: RootState) => state.booking.trips;
const selectMyTripIds = (state: RootState) => state.booking.myTripIds;

export const selectBookingSaving = (state: RootState) => state.booking.saving;
export const selectBookingError = (state: RootState) => state.booking.error;
export const selectMyTripsStatus = (state: RootState) => state.booking.myTripsStatus;
export const selectHostCars = (state: RootState) => state.booking.hostCars;
export const selectHostCarsStatus = (state: RootState) => state.booking.hostCarsStatus;
export const selectHostCalendar = (state: RootState) => state.booking.hostCalendar;
export const selectHostCalendarStatus = (state: RootState) => state.booking.hostCalendarStatus;

export const selectTrip = (state: RootState, bookingId: string): Booking | null =>
  state.booking.trips[bookingId] ?? null;

export const selectUnavailablePeriods = (state: RootState, listingId: string) =>
  state.booking.unavailable[listingId] ?? null;

/** The Renter cannot book yet (Booking's RenterCannotBookException): the message names the renter's id. */
const RENTER_CANNOT_BOOK = /cannot book/i;

/** The latest error, in words for people; backend messages are shown as they are unless written for developers. */
export const selectBookingErrorMessage = createSelector([selectBooking], ({ error }) => {
  if (!error) return null;
  if (error.status === 401) return "Your session has ended. Log in again.";
  if (RENTER_CANNOT_BOOK.test(error.message)) {
    return "You can book once your driver's license is verified and valid until the end of the trip.";
  }
  return error.message || "Something went wrong. Please try again.";
});

const myTrips = createSelector([selectTrips, selectMyTripIds], (trips, ids) =>
  ids ? ids.map((id) => trips[id]).filter((trip): trip is Booking => Boolean(trip)) : null,
);

const byStart = (a: Booking, b: Booking) => a.startDate.localeCompare(b.startDate);

/** The renter's trips: upcoming (requests, confirmed, under way; soonest first) and past (latest first). */
export const selectRenterTripTabs = createSelector([myTrips], (trips) =>
  trips
    ? {
        upcoming: trips.filter((trip) => ACTIVE_STATUSES.includes(trip.status)).sort(byStart),
        // The API lists bookings in no particular order.
        past: trips.filter((trip) => !ACTIVE_STATUSES.includes(trip.status)).sort((a, b) => byStart(b, a)),
      }
    : null,
);

/** The host's trips: open requests (soonest deadline first), upcoming, in progress, and history. */
export const selectHostTripTabs = createSelector([myTrips], (trips) =>
  trips
    ? {
        requests: trips
          .filter((trip) => trip.status === "REQUESTED")
          .sort((a, b) => (a.responseDeadline ?? "").localeCompare(b.responseDeadline ?? "")),
        upcoming: trips.filter((trip) => trip.status === "CONFIRMED").sort(byStart),
        inProgress: trips.filter((trip) => trip.status === "IN_PROGRESS").sort(byStart),
        history: trips.filter((trip) => !ACTIVE_STATUSES.includes(trip.status)),
      }
    : null,
);

/** Other open requests for the same car that ask for some of the same days (accepting declines them). */
export const makeSelectOverlappingRequests = () =>
  createSelector([selectTrips, (_state: RootState, booking: Booking | null) => booking], (trips, booking) =>
    booking && booking.status === "REQUESTED"
      ? Object.values(trips).filter(
          (other) =>
            other.id !== booking.id &&
            other.status === "REQUESTED" &&
            other.listingId === booking.listingId &&
            other.startDate < booking.endDate &&
            booking.startDate < other.endDate,
        )
      : [],
  );

/**
 * A host's car before it is delisted (car removal v1): how many of its trips are confirmed and not started (they get
 * cancelled as the host's cancellations) and under way (the car can't be delisted then). Null until the host's trips
 * are loaded.
 */
export const makeSelectCarTripCounts = () =>
  createSelector([myTrips, (_state: RootState, listingId: string) => listingId], (trips, listingId) => {
    if (!trips) return null;
    const ofCar = trips.filter((trip) => trip.listingId === listingId);
    return {
      upcoming: ofCar.filter((trip) => trip.status === "CONFIRMED").length,
      underWay: ofCar.filter((trip) => trip.status === "IN_PROGRESS").length,
    };
  });
