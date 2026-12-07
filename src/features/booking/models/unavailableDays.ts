import { addDays, parseISO, subDays } from "date-fns";
import type { DateRange as DayRange } from "react-day-picker";
import type { UnavailablePeriod } from "./UnavailablePeriod";

/**
 * Calendar matchers for the booking box. A period [start, end) holds the car from `start` up to the day before
 * `end` (its return day). A trip may start on a period's `end` and end on a period's `start`.
 */
export function unavailableStartDays(periods: UnavailablePeriod[]): DayRange[] {
  return periods.map((period) => ({ from: parseISO(period.startDate), to: subDays(parseISO(period.endDate), 1) }));
}

export function unavailableEndDays(periods: UnavailablePeriod[]): DayRange[] {
  return periods.map((period) => ({ from: addDays(parseISO(period.startDate), 1), to: parseISO(period.endDate) }));
}

/** Whether a trip from `startDate` to the return day `endDate` needs any unavailable day. */
export function overlapsUnavailable(startDate: string, endDate: string, periods: UnavailablePeriod[]): boolean {
  return periods.some((period) => startDate < period.endDate && period.startDate < endDate);
}
