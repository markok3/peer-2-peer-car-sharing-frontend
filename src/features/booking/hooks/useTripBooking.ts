"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { addMonths, parseISO } from "date-fns";
import type { AccountKind } from "@/features/auth";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { BookableCar } from "../models/BookableCar";
import { defaultTripDates, earliestStartDate, tripDays } from "../models/tripDates";
import { tripDatesSchema, type TripDatesInput } from "../schemas/tripDatesSchema";
import { makeSelectTripBooking } from "../store/bookingSelectors";
import { clearBookingError, clearLatestBooking } from "../store/bookingSlice";
import { bookCar } from "../store/bookingThunks";

/** How far ahead the calendars go. */
const BOOKING_HORIZON_MONTHS = 12;

/**
 * The booking box of a car page: trip dates (React Hook Form + zod against the host's terms), the price of the
 * trip, and booking it through Booking. Only a renter login can book; anyone else is sent to the renter login.
 */
export function useTripBooking(car: BookableCar, viewer: AccountKind | null) {
  const dispatch = useAppDispatch();
  const selectTripBooking = useMemo(() => makeSelectTripBooking(), []);
  const { busy, booked, errorMessage, sessionEnded } = useAppSelector((state) =>
    selectTripBooking(state, car.listingId),
  );

  // Fixed when the box opens: the notice is counted from then.
  const [now] = useState(() => new Date());
  const earliestStart = earliestStartDate(car, now);
  const schema = useMemo(() => tripDatesSchema(car, earliestStart), [car, earliestStart]);
  const form = useForm<TripDatesInput>({
    resolver: zodResolver(schema),
    defaultValues: defaultTripDates(car, now),
  });

  useEffect(() => {
    dispatch(clearBookingError());
  }, [dispatch, car.listingId]);

  const [startDate, endDate] = useWatch({ control: form.control, name: ["startDate", "endDate"] });
  const days = startDate && endDate ? tripDays(startDate, endDate) : 0;
  const priced = days >= car.minTripDays && days <= car.maxTripDays;

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await dispatch(bookCar({ listingId: car.listingId, ...values })).unwrap();
    } catch (error) {
      applyServerErrors(form, error);
    }
  });

  const firstDay = parseISO(earliestStart);
  return {
    form,
    onSubmit,
    calendar: {
      earliestStart: firstDay,
      startMonth: firstDay,
      endMonth: addMonths(firstDay, BOOKING_HORIZON_MONTHS),
    },
    /** Days charged and their price, while the dates make a trip the host allows. */
    trip: priced ? { days, total: days * car.dailyPrice.amount } : null,
    /** Kilometres included for the whole trip; null for unlimited. */
    includedKm: car.dailyMileageLimit !== null && priced ? car.dailyMileageLimit * days : null,
    /** Who may book here: a renter books, everyone else logs in as a renter first. */
    canBook: viewer === "renter" && !sessionEnded,
    loggedInAsHost: viewer === "host",
    loginHref: `/login?as=renter&callbackUrl=${encodeURIComponent(`/cars/${car.listingId}`)}`,
    busy: busy || form.formState.isSubmitting,
    booked,
    errorMessage,
    bookOtherDates: () => {
      dispatch(clearLatestBooking());
      form.reset(defaultTripDates(car, new Date()));
    },
  };
}
