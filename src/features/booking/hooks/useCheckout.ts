"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCheckoutCards, usePayForTrip } from "@/features/payments";
import { useLicenseCheck } from "@/features/renters";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { BookableCar } from "../models/BookableCar";
import { checkoutHref } from "../models/checkout";
import { earliestStartDate, tripDays } from "../models/tripDates";
import { claimTermsSchema, type ClaimTermsInput } from "../schemas/claimTermsSchema";
import { tripDatesSchema } from "../schemas/tripDatesSchema";
import { selectBookingErrorMessage, selectBookingSaving } from "../store/bookingSelectors";
import { clearBookingError } from "../store/bookingSlice";
import { bookCar } from "../store/bookingThunks";
import { useDeliveryChoice } from "./useDeliveryChoice";

/** The backend's words when the dates went to someone else in the meantime. */
const DATES_TAKEN = /already booked|blocked/i;
/** The backend's words when the renter has an overdue damage claim (claims v3): no new trips until it is paid. */
const UNPAID_CLAIM = /unpaid damage claim/i;

/**
 * Checkout of a car for the chosen days: where the renter wants the car (pick-up, or delivery to an address or an
 * airport, priced by Booking), the renter's driver's license (checked automatically, inline), the card to pay with,
 * and the one button that pays and books. Paying holds the price, delivery included, on the card (3-D Secure if the
 * bank asks); the booking is placed with that hold and the same delivery place, charged at once for instant cars and
 * when the host accepts a request. On success the renter lands on the trip page.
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
  const delivery = useDeliveryChoice(car, startDate, endDate, days > 0);
  const tripPrice = days * car.dailyPrice.amount;

  // Claims v3: the damage claim terms, ticked before booking (stored with the card hold).
  const terms = useForm<ClaimTermsInput>({ resolver: zodResolver(claimTermsSchema), defaultValues: { agreed: false } });

  const { pay } = payment;
  // The delivery form checks the address and its pin first; the place sent is the one the fee was quoted for.
  const payAndBook = delivery.form.handleSubmit(async () => {
    if (!paymentMethodId || delivery.problem || delivery.fee === null) return;
    const place = delivery.place;
    setPaymentError(null);
    dispatch(clearBookingError());
    const paid = await pay({
      listingId: car.listingId,
      startDate,
      endDate,
      paymentMethodId,
      delivery: place,
      claimChargesConsent: true,
    });
    if (!paid.ok) {
      setPaymentError(paid.message);
      return;
    }
    try {
      const booking = await dispatch(
        bookCar({
          listingId: car.listingId,
          startDate,
          endDate,
          paymentAuthorizationId: paid.authorizationId,
          delivery: place,
        }),
      ).unwrap();
      router.push(`/trips/${booking.id}`);
    } catch {
      // Shown from the store. The unused hold is released by the backend.
    }
  });
  const book = terms.handleSubmit(() => payAndBook());

  const busy = saving || payment.step !== "idle";

  return {
    instant: car.bookingMode === "INSTANT",
    days,
    tripPrice,
    /** The trip plus delivery, as Booking prices it; the trip alone while the delivery fee is unknown. */
    total: tripPrice + (delivery.fee ?? 0),
    delivery,
    terms,
    datesProblem,
    licenseStatus: license.status,
    licenseReady,
    canBook:
      !datesProblem &&
      licenseReady &&
      paymentMethodId !== null &&
      !busy &&
      !delivery.quoting &&
      delivery.problem === null,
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
    unpaidClaim: errorMessage !== null && UNPAID_CLAIM.test(errorMessage),
    book,
    carHref: `/cars/${car.listingId}`,
  };
}
