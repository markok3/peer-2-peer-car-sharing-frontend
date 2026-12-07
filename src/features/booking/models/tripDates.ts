import { addDays, addHours, differenceInCalendarDays, format, parseISO } from "date-fns";
import { env } from "@/config/env";
import type { BookableCar } from "./BookableCar";

/** yyyy-MM-dd of a date in the browser's time zone. */
export const toIsoDate = (date: Date) => format(date, "yyyy-MM-dd");

/** Days charged for a trip: from the pick-up day to the return day (as Booking counts them). */
export const tripDays = (startDate: string, endDate: string) =>
  differenceInCalendarDays(parseISO(endDate), parseISO(startDate));

/**
 * The first day a trip can start, given the host's notice: the day it is once the notice has passed. Today when
 * same-day booking is on (testing).
 */
export const earliestStartDate = (car: BookableCar, now: Date) =>
  toIsoDate(addHours(now, env.sameDayBooking ? 0 : car.advanceNoticeHours));

/** Dates the booking box starts with: the earliest start, and a three-day trip (or the closest length allowed). */
export function defaultTripDates(car: BookableCar, now: Date) {
  const startDate = earliestStartDate(car, now);
  const days = Math.min(Math.max(3, car.minTripDays), car.maxTripDays);
  return { startDate, endDate: toIsoDate(addDays(parseISO(startDate), days)) };
}

/** "12 Dec" */
export const formatTripDate = (date: string) => format(parseISO(date), "d MMM");

/** "12 Dec 2026" */
export const formatLongTripDate = (date: string) => format(parseISO(date), "d MMM yyyy");

/** "Tue 2 Mar, 10:00" in the browser's time zone, for a request's deadline (an ISO instant). */
export const formatDeadline = (instant: string) => format(parseISO(instant), "EEE d MMM, HH:mm");

/** Today as yyyy-MM-dd in the browser's time zone. */
export const todayIso = () => toIsoDate(new Date());
