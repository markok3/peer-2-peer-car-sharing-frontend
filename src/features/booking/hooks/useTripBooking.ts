"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { addMonths, parseISO } from "date-fns";
import type { AccountKind } from "@/features/auth";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { BookableCar } from "../models/BookableCar";
import { checkoutHref } from "../models/checkout";
import { defaultTripDates, earliestStartDate, toIsoDate, tripDays } from "../models/tripDates";
import { unavailableEndDays, unavailableStartDays } from "../models/unavailableDays";
import { tripDatesSchema, type TripDatesInput } from "../schemas/tripDatesSchema";
import { selectUnavailablePeriods } from "../store/bookingSelectors";
import { loadUnavailablePeriods } from "../store/bookingThunks";

/** How far ahead the calendars go. */
const BOOKING_HORIZON_MONTHS = 12;
const NO_PERIODS: never[] = [];

/**
 * The booking box of a car page: trip dates (React Hook Form + zod against the host's terms and the days already
 * taken) and their price. "Continue" opens checkout; anyone but a renter logs in as a renter first and comes back
 * to checkout.
 */
export function useTripBooking(car: BookableCar, viewer: AccountKind | null) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const unavailable = useAppSelector((state) => selectUnavailablePeriods(state, car.listingId)) ?? NO_PERIODS;

  // Fixed when the box opens: the notice is counted from then.
  const [now] = useState(() => new Date());
  const earliestStart = earliestStartDate(car, now);
  const firstDay = parseISO(earliestStart);
  const lastDay = addMonths(firstDay, BOOKING_HORIZON_MONTHS);

  const from = toIsoDate(now);
  const to = toIsoDate(lastDay);
  useEffect(() => {
    dispatch(loadUnavailablePeriods({ listingId: car.listingId, from, to }));
  }, [dispatch, car.listingId, from, to]);

  const schema = useMemo(() => tripDatesSchema(car, earliestStart, unavailable), [car, earliestStart, unavailable]);
  const form = useForm<TripDatesInput>({
    resolver: zodResolver(schema),
    defaultValues: defaultTripDates(car, now),
  });

  const [startDate, endDate] = useWatch({ control: form.control, name: ["startDate", "endDate"] });
  const days = startDate && endDate ? tripDays(startDate, endDate) : 0;
  const priced = days >= car.minTripDays && days <= car.maxTripDays;
  const canBook = viewer === "renter";

  const onSubmit = form.handleSubmit((values) => {
    router.push(checkoutHref(car.listingId, values.startDate, values.endDate));
  });
  // Visitors and hosts log in as a renter and come back to checkout with the dates they chose.
  const checkout = checkoutHref(car.listingId, startDate || earliestStart, endDate || earliestStart);

  return {
    form,
    onSubmit,
    calendar: {
      startMonth: firstDay,
      endMonth: lastDay,
      startDisabled: [{ before: firstDay }, { after: lastDay }, ...unavailableStartDays(unavailable)],
      endDisabled: [{ before: firstDay }, { after: lastDay }, ...unavailableEndDays(unavailable)],
    },
    /** Days charged and their price, while the dates make a trip the host allows. */
    trip: priced ? { days, total: days * car.dailyPrice.amount } : null,
    /** Kilometres included for the whole trip; null for unlimited. */
    includedKm: car.dailyMileageLimit !== null && priced ? car.dailyMileageLimit * days : null,
    canBook,
    loggedInAsHost: viewer === "host",
    loginHref: `/login?as=renter&callbackUrl=${encodeURIComponent(checkout)}`,
    instant: car.bookingMode === "INSTANT",
    busy: form.formState.isSubmitting,
  };
}
