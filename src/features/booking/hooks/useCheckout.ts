"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLicenseCheck } from "@/features/renters";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { BookableCar } from "../models/BookableCar";
import { checkoutHref } from "../models/checkout";
import { earliestStartDate, tripDays } from "../models/tripDates";
import { tripDatesSchema } from "../schemas/tripDatesSchema";
import { selectBookingErrorMessage, selectBookingSaving } from "../store/bookingSelectors";
import { clearBookingError } from "../store/bookingSlice";
import { bookCar } from "../store/bookingThunks";

/** The backend's words when the dates went to someone else in the meantime. */
const DATES_TAKEN = /already booked|blocked/i;

/**
 * Checkout of a car for the chosen days: the renter's driver's license (checked automatically, inline) and the one
 * button that books instantly or sends the request. On success the renter lands on the trip page.
 */
export function useCheckout(car: BookableCar, startDate: string, endDate: string) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const license = useLicenseCheck(checkoutHref(car.listingId, startDate, endDate));
  const saving = useAppSelector(selectBookingSaving);
  const errorMessage = useAppSelector(selectBookingErrorMessage);

  useEffect(() => {
    dispatch(clearBookingError());
  }, [dispatch]);

  // The dates come from the address: check them against the host's terms again (they may be old).
  const datesCheck = tripDatesSchema(car, earliestStartDate(car, new Date())).safeParse({ startDate, endDate });
  const datesProblem = datesCheck.success ? null : (datesCheck.error.issues[0]?.message ?? "Choose other dates.");
  const days = datesCheck.success ? tripDays(startDate, endDate) : 0;
  const licenseReady = license.status === "verified" || license.status === "expiring";

  const book = useCallback(async () => {
    try {
      const booking = await dispatch(bookCar({ listingId: car.listingId, startDate, endDate })).unwrap();
      router.push(`/trips/${booking.id}`);
    } catch {
      // Shown from the store.
    }
  }, [dispatch, router, car.listingId, startDate, endDate]);

  return {
    instant: car.bookingMode === "INSTANT",
    days,
    total: days * car.dailyPrice.amount,
    datesProblem,
    licenseStatus: license.status,
    licenseReady,
    canBook: !datesProblem && licenseReady && !saving,
    saving,
    errorMessage,
    datesTaken: errorMessage !== null && DATES_TAKEN.test(errorMessage),
    book,
    carHref: `/cars/${car.listingId}`,
  };
}
