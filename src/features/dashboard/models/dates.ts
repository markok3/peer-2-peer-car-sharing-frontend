import { format } from "date-fns";

/** yyyy-MM-dd of a date in the browser's time zone (booking dates are plain days). */
export const toIsoDate = (date: Date) => format(date, "yyyy-MM-dd");
