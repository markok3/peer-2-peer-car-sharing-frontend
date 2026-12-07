import type { BookingStatus } from "./Booking";

/** How a status is called in the app (the design system's status table). */
export const bookingStatusLabels: Record<BookingStatus, string> = {
  REQUESTED: "Pending",
  CONFIRMED: "Confirmed",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  DECLINED: "Declined",
  EXPIRED: "Expired",
  CANCELLED: "Cancelled",
};

/** Still ahead or under way (renter's "Upcoming" tab). */
export const ACTIVE_STATUSES: readonly BookingStatus[] = ["REQUESTED", "CONFIRMED", "IN_PROGRESS"];
