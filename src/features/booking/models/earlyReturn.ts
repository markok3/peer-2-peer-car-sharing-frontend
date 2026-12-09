import { addDays, format, parseISO } from "date-fns";
import { env } from "@/config/env";
import type { Booking } from "./Booking";

const iso = (date: Date) => format(date, "yyyy-MM-dd");

/**
 * The days a renter may ask to return on, as Booking allows them: after the pick-up day (a trip lasts at least one
 * day; the pick-up day itself too while testing with `sameDayReturn`), from today on (a same-day return is fine), and
 * before the booked return day. `last` is before `first` when no day is left.
 */
export function earlyReturnWindow(trip: Pick<Booking, "startDate" | "endDate">, today: string) {
  const earliest = env.sameDayReturn ? trip.startDate : iso(addDays(parseISO(trip.startDate), 1));
  const first = earliest > today ? earliest : today;
  const last = iso(addDays(parseISO(trip.endDate), -1));
  return { first, last, any: first <= last };
}

/** Days between two yyyy-MM-dd days. */
export const daysBetween = (from: string, to: string) =>
  Math.round((parseISO(to).getTime() - parseISO(from).getTime()) / 86_400_000);

/**
 * Charged days the renter won't use when returning on `returnDate`: the full days after it, up to the booked return
 * day. The return day itself always counts as used (Booking's `EarlyReturn.unusedDays`).
 */
export const unusedDays = (returnDate: string, bookedReturnDate: string) =>
  Math.max(0, daysBetween(returnDate, bookedReturnDate) - 1);

/**
 * What one booked day cost the renter, as Booking works it out (`Booking.pricePerChargedDay`): the trip price (the
 * total without a delivery fee, which stays paid) divided by the booked days, rounded down to the cent.
 */
export const pricePerChargedDay = (trip: Pick<Booking, "tripPriceAmount" | "totalPriceAmount" | "days">) =>
  Math.floor(((trip.tripPriceAmount ?? trip.totalPriceAmount) / Math.max(trip.days, 1)) * 100) / 100;

/** The day the car is due back: the agreed early return day while one is accepted, otherwise the booked one. */
export const returnDay = (trip: Pick<Booking, "endDate" | "earlyReturn">) =>
  trip.earlyReturn?.status === "ACCEPTED" ? trip.earlyReturn.returnDate : trip.endDate;

/**
 * The first day the renter may check out and end the trip, as Booking decides it (`Booking.endableFrom`): the return
 * day, or the pick-up day while testing with `sameDayReturn`.
 */
export const endableFrom = (trip: Pick<Booking, "startDate" | "endDate" | "earlyReturn">) =>
  env.sameDayReturn ? trip.startDate : returnDay(trip);

/** Whether the trip has an open early return. */
export const hasOpenEarlyReturn = (trip: Booking | null) => trip?.earlyReturn?.status === "REQUESTED";
