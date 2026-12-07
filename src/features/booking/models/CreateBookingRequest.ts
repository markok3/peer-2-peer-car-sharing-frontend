/** Backend `CreateBookingRequest`. `startDate` is the pick-up day, `endDate` the return day (yyyy-MM-dd). */
export type CreateBookingRequest = {
  listingId: string;
  startDate: string;
  endDate: string;
};
