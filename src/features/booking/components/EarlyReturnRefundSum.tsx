import { addDays, format, parseISO } from "date-fns";
import { formatPrice } from "@/lib/format";
import { formatTripDate } from "../models/tripDates";

type EarlyReturnRefundSumProps = {
  returnDate: string;
  bookedReturnDate: string;
  unusedDays: number;
  perDay: number;
  currency: string;
};

const iso = (date: Date) => format(date, "yyyy-MM-dd");
const daysLabel = (count: number) => (count === 1 ? "1 day" : `${count} days`);

/**
 * How the most the host may give back is worked out: the full days after the return day (which itself counts as a
 * used day) times what one booked day cost.
 */
export function EarlyReturnRefundSum({
  returnDate,
  bookedReturnDate,
  unusedDays,
  perDay,
  currency,
}: EarlyReturnRefundSumProps) {
  if (unusedDays <= 0) {
    return (
      <p className="text-caption text-muted-foreground">
        No unused days: {formatTripDate(returnDate)} counts as a used day, and the trip was booked until{" "}
        {formatTripDate(bookedReturnDate)}.
      </p>
    );
  }
  const first = iso(addDays(parseISO(returnDate), 1));
  const last = iso(addDays(parseISO(bookedReturnDate), -1));
  return (
    <div className="flex flex-col gap-1 rounded-lg border bg-muted/40 p-3 text-sm">
      <div className="flex justify-between gap-4">
        <span className="text-muted-foreground">Unused days</span>
        <span>{first === last ? formatTripDate(first) : `${formatTripDate(first)} to ${formatTripDate(last)}`}</span>
      </div>
      <div className="flex justify-between gap-4 tabular-nums">
        <span className="text-muted-foreground">
          {formatPrice(perDay, currency)} × {daysLabel(unusedDays)}
        </span>
        <span className="font-medium">{formatPrice(perDay * unusedDays, currency)} at most</span>
      </div>
      <p className="text-caption text-muted-foreground">
        The return day, {formatTripDate(returnDate)}, counts as a used day.
      </p>
    </div>
  );
}
