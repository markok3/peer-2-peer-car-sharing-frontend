/** The trip a case is about, as it was when the case was opened (backend `CaseTripResponse`). */
export type CaseTrip = {
  bookingId: string;
  carName: string | null;
  startDate: string;
  endDate: string;
  status: string;
};
