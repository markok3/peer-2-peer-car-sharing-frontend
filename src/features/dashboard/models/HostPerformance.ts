/** Booked ÷ bookable days of the host's cars; `rate` is a fraction (0.42 = 42 %), null when nothing was bookable. */
export type Utilization = { bookedDays: number; bookableDays: number; rate: number | null };

/**
 * Backend `HostPerformanceResponse` (`GET /v1/host-performance?months=`, module `booking`): trips, utilization and
 * reliability. Definitions in the backend's docs/host-portal/host-dashboard-v1-research-and-plan.md, section 5.
 */
export type HostPerformance = {
  /** First day counted, yyyy-MM-dd. */
  from: string;
  /** The day after the last one counted (tomorrow). */
  to: string;
  /** Currency of the booking values; null before the first trip. */
  currency: string | null;
  /** One per calendar month, oldest first; the current one to date. */
  months: {
    /** yyyy-MM */
    month: string;
    tripsStarted: number;
    utilization: Utilization;
    bookingValue: number;
  }[];
  /** One per car, over the whole window, most booked first. */
  cars: {
    listingId: string;
    carName: string | null;
    thumbnailUrl: string | null;
    bookable: boolean;
    tripsStarted: number;
    tripsCompleted: number;
    utilization: Utilization;
    bookingValue: number;
    averageDailyRate: number | null;
  }[];
  /** Pick-ups in the window; `inProgress` and `upcoming` as they are now. */
  trips: {
    completed: number;
    inProgress: number;
    upcoming: number;
    cancelledByHost: number;
    cancelledByRenter: number;
    declined: number;
    expired: number;
  };
  /** The last 365 days. Rates are fractions, null when there is nothing to count. */
  reliability: {
    since: string;
    requests: number;
    accepted: number;
    declined: number;
    expired: number;
    acceptanceRate: number | null;
    responseRate: number | null;
    medianResponseMinutes: number | null;
    confirmedBookings: number;
    hostCancellations: number;
    cancellationRate: number | null;
  };
  last30Days: Utilization;
};
