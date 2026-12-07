import { z } from "zod";
import type { BookableCar } from "../models/BookableCar";
import { formatTripDate, tripDays } from "../models/tripDates";
import type { UnavailablePeriod } from "../models/UnavailablePeriod";
import { overlapsUnavailable } from "../models/unavailableDays";

const days = (count: number) => (count === 1 ? "1 day" : `${count} days`);

/**
 * Trip dates in the booking box. Checks the host's terms (notice, shortest and longest trip) and the days the car is
 * already taken; the backend checks all of it again, and the renter, when the trip is booked.
 */
export function tripDatesSchema(car: BookableCar, earliestStart: string, unavailable: UnavailablePeriod[] = []) {
  return z
    .object({
      startDate: z.string().min(1, "Choose the day your trip starts."),
      endDate: z.string().min(1, "Choose the day your trip ends."),
    })
    .superRefine(({ startDate, endDate }, ctx) => {
      if (startDate && startDate < earliestStart) {
        ctx.addIssue({
          code: "custom",
          path: ["startDate"],
          message: `The host needs ${car.advanceNoticeLabel} notice. The earliest start is ${formatTripDate(earliestStart)}.`,
        });
      }
      if (!startDate || !endDate) return;
      const length = tripDays(startDate, endDate);
      if (length < 1) {
        ctx.addIssue({ code: "custom", path: ["endDate"], message: "The trip must end after the day it starts." });
      } else if (length < car.minTripDays) {
        ctx.addIssue({ code: "custom", path: ["endDate"], message: `Trips with this car last at least ${days(car.minTripDays)}.` });
      } else if (length > car.maxTripDays) {
        ctx.addIssue({ code: "custom", path: ["endDate"], message: `Trips with this car last at most ${days(car.maxTripDays)}.` });
      } else if (overlapsUnavailable(startDate, endDate, unavailable)) {
        ctx.addIssue({ code: "custom", path: ["endDate"], message: "The car is already booked for some of these days." });
      }
    });
}

export type TripDatesInput = z.infer<ReturnType<typeof tripDatesSchema>>;
