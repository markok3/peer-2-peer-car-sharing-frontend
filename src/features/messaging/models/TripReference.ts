/** Backend `TripReferenceResponse`: a booking between the two participants. */
export type TripReference = {
  bookingId: string;
  carName: string | null;
  /** yyyy-MM-dd */
  startDate: string | null;
  /** yyyy-MM-dd */
  endDate: string | null;
  status: "REQUESTED" | "CONFIRMED" | "DECLINED" | "EXPIRED" | "CANCELLED" | "IN_PROGRESS" | "COMPLETED";
};
