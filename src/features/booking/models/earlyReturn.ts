import { addDays, format, parseISO } from "date-fns";
import type { Booking } from "./Booking";

const iso = (date: Date) => format(date, "yyyy-MM-dd");

/**
 * The days a renter may ask to return on, as Booking allows them: after the pick-up day (a trip lasts at least one
 * day), not before today, and before the booked return day. `last` is before `first` when no day is left.
 */
export function earlyReturnWindow(trip: Pick<Booking, "startDate" | "endDate">, today: string) {
  const dayAfterPickUp = iso(addDays(parseISO(trip.startDate), 1));
  const first = dayAfterPickUp > today ? dayAfterPickUp : today;
  const last = iso(addDays(parseISO(trip.endDate), -1));
  return { first, last, any: first <= last };
}

/** Days between two yyyy-MM-dd days. */
export const daysBetween = (from: string, to: string) =>
  Math.round((parseISO(to).getTime() - parseISO(from).getTime()) / 86_400_000);

/** Whether the trip has an open early return. */
export const hasOpenEarlyReturn = (trip: Booking | null) => trip?.earlyReturn?.status === "REQUESTED";
