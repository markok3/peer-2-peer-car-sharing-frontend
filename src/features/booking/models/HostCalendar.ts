import type { Booking } from "./Booking";

/** Backend `HostCarResponse`: one of the host's cars, to pick its calendar. */
export type HostCar = {
  listingId: string;
  carName: string | null;
  thumbnailUrl: string | null;
  dailyPriceAmount: number;
  dailyPriceCurrency: string;
  bookingMode: "INSTANT" | "REQUEST";
  /** False while the car is paused or delisted. */
  bookable: boolean;
};

/** Backend `CalendarBlockResponse`: days the host blocked; `endDate` is the day the car is free again. */
export type CalendarBlock = { id: string; startDate: string; endDate: string; note: string | null };

/** Backend `HostCalendarResponse`: one car's trips, open requests and blocks for a window of days. */
export type HostCalendar = {
  listingId: string;
  carName: string | null;
  thumbnailUrl: string | null;
  dailyPriceAmount: number;
  dailyPriceCurrency: string;
  bookingMode: "INSTANT" | "REQUEST";
  bookable: boolean;
  bookings: Booking[];
  requests: Booking[];
  blocks: CalendarBlock[];
};

/** Backend `BlockDatesRequest`. */
export type BlockDatesRequest = { startDate: string; endDate: string; note: string | null };
