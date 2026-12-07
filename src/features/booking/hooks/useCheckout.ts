"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCheckoutCards, usePayForTrip } from "@/features/payments";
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
 * Checkout of a car for the chosen days: the renter's driver's license (checked automatically, inline), the card to
 * pay with, and the one button that pays and books. Paying holds the trip's price on the card (3-D Secure if the bank
 * asks); the booking is placed with that hold, charged at once for instant cars and when the host accepts a request.
 * On success the renter lands on the trip page.
 */
export function useCheckout(car: BookableCar, startDate: string, endDate: string) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const license = useLicenseCheck(checkoutHref(car.listingId, startDate, endDate));
  const saving = useAppSelector(selectBookingSaving);
  const bookingError = useAppSelector(selectBookingErrorMessage);
  const cards = useCheckoutCards();
  const payment = usePayForTrip();
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const errorMessage = paymentError ?? bookingError;
  const paymentMethodId = cards.chosen?.id ?? null;

  useEffect(() => {
    dispatch(clearBookingError());
  }, [dispatch]);

  // The dates come from the address: check them against the host's terms again (they may be old).
  const datesCheck = tripDatesSchema(car, earliestStartDate(car, new Date())).safeParse({ startDate, endDate });
  const datesProblem = datesCheck.success ? null : (datesCheck.error.issues[0]?.message ?? "Choose other dates.");
  const days = datesCheck.success ? tripDays(startDate, endDate) : 0;
  const licenseReady = license.status === "verified" || license.status === "expiring";

  const { pay } = payment;
  const book = useCallback(async () => {
    if (!paymentMethodId) return;
    setPaymentError(null);
    dispatch(clearBookingError());
    const paid = await pay({ listingId: car.listingId, startDate, endDate, paymentMethodId });
    if (!paid.ok) {
      setPaymentError(paid.message);
      return;
    }
    try {
      const booking = await dispatch(
        bookCar({ listingId: car.listingId, startDate, endDate, paymentAuthorizationId: paid.authorizationId }),
      ).unwrap();
      router.push(`/trips/${booking.id}`);
    } catch {
      // Shown from the store. The unused hold is released by the backend.
    }
  }, [dispatch, router, pay, car.listingId, startDate, endDate, paymentMethodId]);

  const busy = saving || payment.step !== "idle";

  return {
    instant: car.bookingMode === "INSTANT",
    days,
    total: days * car.dailyPrice.amount,
    datesProblem,
    licenseStatus: license.status,
    licenseReady,
    canBook: !datesProblem && licenseReady && paymentMethodId !== null && !busy,
    saving: busy,
    /** What the button is waiting for, in words; null when idle. */
    progress:
      payment.step === "bank"
        ? "Confirm with your bank…"
        : payment.step === "holding"
          ? "Checking your card…"
          : saving
            ? "Booking…"
            : null,
    cards,
    errorMessage,
    datesTaken: errorMessage !== null && DATES_TAKEN.test(errorMessage),
    book,
    carHref: `/cars/${car.listingId}`,
  };
}
