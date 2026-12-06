import type { DateRange } from "react-day-picker";

/** What the renter typed in the search bar: where, from, until. */
export type SearchCriteria = {
  location: string;
  dates: DateRange | undefined;
  startTime: string;
  endTime: string;
};
