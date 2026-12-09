import { addDays, format, parseISO, subDays } from "date-fns";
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

/** The colour of a bar on the host calendar: a trip's status, open requests or a block. */
export type CalendarBarTone = "pending" | "booked" | "inProgress" | "completed" | "blocked";

/**
 * What one day of the host calendar shows as a bar (Airbnb's host calendar): a trip, open requests or a block, joined
 * across the days it covers. `starts` and `ends` round the bar's ends; the label is the renter's name, the number of
 * requests or the block's note.
 */
export type CalendarDayBar = { tone: CalendarBarTone; label: string; starts: boolean; ends: boolean };

const toneOfTrip: Partial<Record<Booking["status"], CalendarBarTone>> = {
  CONFIRMED: "booked",
  IN_PROGRESS: "inProgress",
  COMPLETED: "completed",
};

/** One key per trip, block or set of requests, so a bar joins the days that show the same thing. */
function keyOf(content: CalendarDayContent): string | null {
  switch (content.kind) {
    case "booking":
      return `booking:${content.booking.id}`;
    case "block":
      return `block:${content.block.id}`;
    case "request":
      return `requests:${content.requests.map((request) => request.id).join(",")}`;
    case "free":
      return null;
  }
}

/** The bar on `day` (yyyy-MM-dd), or null when the day is free. */
export function dayBar(calendar: HostCalendar, day: string): CalendarDayBar | null {
  const content = contentOf(calendar, day);
  const key = keyOf(content);
  if (!key) return null;
  const starts = keyOf(contentOf(calendar, dayBefore(day))) !== key;
  const ends = keyOf(contentOf(calendar, dayAfter(day))) !== key;
  switch (content.kind) {
    case "booking":
      return {
        tone: toneOfTrip[content.booking.status] ?? "blocked",
        label: content.booking.renterFirstName ?? "Renter",
        starts,
        ends,
      };
    case "request":
      return {
        tone: "pending",
        label:
          content.requests.length === 1
            ? `${content.requests[0].renterFirstName ?? "Renter"} asks`
            : `${content.requests.length} requests`,
        starts,
        ends,
      };
    default:
      return { tone: "blocked", label: content.kind === "block" ? (content.block.note ?? "Blocked") : "Blocked", starts, ends };
  }
}

/**
 * Bar colours: the booking status colours (`BookingStatusBadge`), blocked days in neutral. On phones the bar is a thin
 * line without the name, where the soft fills nearly vanish on a white day, so there it takes the status's solid colour.
 */
export const calendarBarToneClassNames: Record<CalendarBarTone, string> = {
  pending: "bg-warning-soft text-warning-soft-foreground max-sm:bg-warning",
  booked: "bg-info-soft text-info-soft-foreground max-sm:bg-info",
  inProgress: "bg-primary-soft text-primary-soft-foreground max-sm:bg-primary",
  completed: "bg-success-soft text-success-soft-foreground max-sm:bg-success",
  blocked: "bg-neutral-soft text-neutral-soft-foreground max-sm:bg-muted-foreground/50",
};

export const isoDay = (date: Date) => format(date, "yyyy-MM-dd");

/** The day before, as yyyy-MM-dd. */
export const dayBefore = (day: string) => isoDay(subDays(parseISO(day), 1));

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
