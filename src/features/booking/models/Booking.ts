/** Backend `BookingResponse`: a renter's booking of a car, with the price agreed at booking time. */
export type Booking = {
  id: string;
  listingId: string;
  renterId: string;
  hostId: string;
  /** Pick-up day, yyyy-MM-dd. */
  startDate: string;
  /** Return day, yyyy-MM-dd. */
  endDate: string;
  /** Days charged: from the pick-up day to the return day. */
  days: number;
  totalPriceAmount: number;
  totalPriceCurrency: string;
  status: "CONFIRMED" | "CANCELLED" | "COMPLETED";
};
