import { addDays, format, parseISO, subDays } from "date-fns";
import type { DateRange as DayRange } from "react-day-picker";
import type { Booking } from "./Booking";
import type { CalendarBlock, HostCalendar } from "./HostCalendar";

/** What is on one day of the host calendar. */
export type CalendarDayContent =
  | { kind: "booking"; booking: Booking }
  | { kind: "request"; requests: Booking[] }
  | { kind: "block"; block: CalendarBlock }
  | { kind: "free" };

const covers = (start: string, end: string, day: string) => start <= day && day < end;

/** The day's trip, block or requests (a trip or a block wins over requests, which hold no dates). */
export function contentOf(calendar: HostCalendar, day: string): CalendarDayContent {
  const booking = calendar.bookings.find((trip) => covers(trip.startDate, trip.endDate, day));
  if (booking) return { kind: "booking", booking };
  const block = calendar.blocks.find((candidate) => covers(candidate.startDate, candidate.endDate, day));
  if (block) return { kind: "block", block };
  const requests = calendar.requests.filter((request) => covers(request.startDate, request.endDate, day));
  if (requests.length > 0) return { kind: "request", requests };
  return { kind: "free" };
}

/** A period [start, end) as the days it covers, for react-day-picker modifiers. */
const days = (start: string, end: string): DayRange => ({ from: parseISO(start), to: subDays(parseISO(end), 1) });

/** react-day-picker modifiers of the host calendar, in the booking status colours. */
export function calendarModifiers(calendar: HostCalendar | null) {
  if (!calendar) return {};
  return {
    booked: calendar.bookings.filter((trip) => trip.status === "CONFIRMED").map((trip) => days(trip.startDate, trip.endDate)),
    inProgress: calendar.bookings
      .filter((trip) => trip.status === "IN_PROGRESS")
      .map((trip) => days(trip.startDate, trip.endDate)),
    completed: calendar.bookings
      .filter((trip) => trip.status === "COMPLETED")
      .map((trip) => days(trip.startDate, trip.endDate)),
    pending: calendar.requests.map((request) => days(request.startDate, request.endDate)),
    blocked: calendar.blocks.map((block) => days(block.startDate, block.endDate)),
  };
}

export const calendarModifierClassNames = {
  booked: "[&>button]:bg-info-soft [&>button]:text-info-soft-foreground",
  inProgress: "[&>button]:bg-primary-soft [&>button]:text-primary-soft-foreground",
  completed: "[&>button]:bg-success-soft [&>button]:text-success-soft-foreground",
  pending: "[&>button]:bg-warning-soft [&>button]:text-warning-soft-foreground",
  blocked: "[&>button]:bg-neutral-soft [&>button]:text-neutral-soft-foreground [&>button]:line-through",
};

export const isoDay = (date: Date) => format(date, "yyyy-MM-dd");

/** The day after, as yyyy-MM-dd (a block's end is the day the car is free again). */
export const dayAfter = (day: string) => isoDay(addDays(parseISO(day), 1));

/** The last day of a period [start, end). */
export const lastDayOf = (end: string) => isoDay(subDays(parseISO(end), 1));

/** Confirmed and under-way trips that hold some of the days from `firstDay` to `lastDay` (both included). */
export function tripsHolding(calendar: HostCalendar, firstDay: string, lastDay: string): Booking[] {
  const end = dayAfter(lastDay);
  return calendar.bookings.filter(
    (trip) =>
      (trip.status === "CONFIRMED" || trip.status === "IN_PROGRESS") && trip.startDate < end && firstDay < trip.endDate,
  );
}

/** The host may cancel a confirmed trip until the day before pick-up. */
export const hostCanCancel = (trip: Booking, today: string) => trip.status === "CONFIRMED" && today < trip.startDate;

/**
 * Past days with nothing on them, or only a block: they can't be picked (past days can't be blocked or unblocked).
 * Past trips and requests stay clickable, to open them.
 */
export function isPastFreeOrBlocked(calendar: HostCalendar, day: string, today: string) {
  if (day >= today) return false;
  const kind = contentOf(calendar, day).kind;
  return kind === "free" || kind === "block";
}

/** Open requests that ask for some of the days from `firstDay` to `lastDay` (both included). */
export function requestsFor(calendar: HostCalendar, firstDay: string, lastDay: string): Booking[] {
  const end = dayAfter(lastDay);
  return calendar.requests.filter((request) => request.startDate < end && firstDay < request.endDate);
}
