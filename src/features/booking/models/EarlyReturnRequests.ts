/** Backend `RequestEarlyReturnRequest`: the renter asks to return on an earlier day. */
export type RequestEarlyReturnRequest = {
  /** yyyy-MM-dd, before the booked return day. */
  returnDate: string;
  message: string | null;
};

/** Backend `AcceptEarlyReturnRequest`: the host accepts, optionally giving back part of the unused days. */
export type AcceptEarlyReturnRequest = {
  /** In the trip's currency; null or 0 for nothing. */
  refundAmount: number | null;
  message: string | null;
};
