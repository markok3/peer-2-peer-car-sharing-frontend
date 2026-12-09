import { createSelector } from "@reduxjs/toolkit";
import { addDays, format, parseISO } from "date-fns";
import type { Booking } from "@/features/booking";
import { listingTitle, type Listing } from "@/features/listing";
import { ratingLabel, type RatingSummary } from "@/features/reviews";
import { formatMoney, formatMoment } from "@/lib/format";
import type { RootState } from "@/store/store";
import type {
  AgendaDay,
  AgendaEntry,
  AttentionItem,
  CarPerformanceRow,
  ChartMonth,
  CountRow,
  DashboardCar,
  MoneySummary,
  ReliabilityRow,
  StatTile,
  UtilizationMonth,
} from "../models/DashboardViews";
import type { HostPerformanceReport } from "../models/HostDashboard";
import type { Utilization } from "../models/HostPerformance";

export const selectDashboardState = (state: RootState) => state.dashboard.state;
export const selectDashboardError = (state: RootState) => state.dashboard.error;
const selectOverview = (state: RootState) => state.dashboard.overview;

/** How far ahead the agenda looks. */
const AGENDA_DAYS = 7;

/** Goals after Turo's All-Star Host thresholds: guidance for the host, not enforced anywhere. */
export const RELIABILITY_GOALS = {
  acceptance: 0.9,
  response: 0.95,
  cancellation: 0.03,
} as const;

// ---------- formatting ----------

const percent = (rate: number | null) =>
  rate === null ? "–" : `${Math.round(rate * 100)}%`;
const day = (iso: string) => format(parseISO(iso), "d MMM");
/** "5 Nov", or "5 Nov 2027" when it isn't in the same year as `today`. */
const dayFrom = (iso: string, today: string) =>
  iso.slice(0, 4) === today.slice(0, 4)
    ? day(iso)
    : format(parseISO(iso), "d MMM yyyy");
const plural = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`;
const money = (amount: number, currency: string | null) =>
  currency ? formatMoney(amount, currency) : "–";
const carName = (trip: Booking) => trip.carName ?? "Your car";

/** "42 min", "3 h 10 min", "2 days". */
export function formatResponseTime(minutes: number | null): string {
  if (minutes === null) return "–";
  if (minutes < 60) return `${Math.max(1, minutes)} min`;
  if (minutes < 24 * 60) {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
  }
  return plural(Math.round(minutes / (24 * 60)), "day");
}

const utilizationHint = (utilization: Utilization) =>
  utilization.bookableDays === 0
    ? "No bookable days yet"
    : `${plural(utilization.bookedDays, "day")} booked of ${utilization.bookableDays}`;

// ---------- Dashboard ----------

/** Pick-ups (confirmed trips) and returns (trips under way) up to a week ahead, grouped by day; late ones first. */
export const selectAgenda = createSelector(
  [selectOverview, (_: RootState, today: string) => today],
  (overview, today): AgendaDay[] => {
    const until = format(addDays(parseISO(today), AGENDA_DAYS), "yyyy-MM-dd");
    const tomorrow = format(addDays(parseISO(today), 1), "yyyy-MM-dd");
    const entries: (AgendaEntry & { date: string })[] = [];
    for (const trip of overview?.bookings ?? []) {
      const kind =
        trip.status === "CONFIRMED"
          ? "pick-up"
          : trip.status === "IN_PROGRESS"
            ? "return"
            : null;
      // A return goes on the day the car is due: the agreed early return day, if the host accepted one.
      const date =
        kind === "pick-up"
          ? trip.startDate
          : trip.earlyReturn?.status === "ACCEPTED"
            ? trip.earlyReturn.returnDate
            : trip.endDate;
      if (!kind || date > until) continue;
      entries.push({
        id: `${trip.id}-${kind}`,
        kind,
        overdue: date < today,
        car: carName(trip),
        renter: trip.renterFirstName,
        thumbnailUrl: trip.thumbnailUrl,
        dates: `${day(trip.startDate)} – ${day(trip.endDate)}`,
        href: `/host/trips/${trip.id}`,
        date,
      });
    }
    const groups = new Map<string, AgendaDay>();
    for (const entry of entries.sort(
      (a, b) => a.date.localeCompare(b.date) || a.kind.localeCompare(b.kind),
    )) {
      const key = entry.overdue ? "overdue" : entry.date;
      const label = entry.overdue
        ? "Overdue"
        : entry.date === today
          ? "Today"
          : entry.date === tomorrow
            ? "Tomorrow"
            : format(parseISO(entry.date), "EEE d MMM");
      const group = groups.get(key) ?? { key, label, entries: [] };
      group.entries.push(entry);
      groups.set(key, group);
    }
    return [...groups.values()];
  },
);

/** What the host should act on, most urgent first. */
export const selectAttentionItems = createSelector(
  [selectOverview, (_: RootState, unreadMessages: number) => unreadMessages],
  (overview, unreadMessages): AttentionItem[] => {
    if (!overview) return [];
    const items: AttentionItem[] = [];
    const requests = (overview.bookings ?? []).filter(
      (trip) => trip.status === "REQUESTED",
    );
    if (requests.length > 0) {
      const deadline = requests
        .map((trip) => trip.responseDeadline)
        .filter((value): value is string => value !== null)
        .sort()[0];
      items.push({
        id: "requests",
        kind: "requests",
        title:
          requests.length === 1
            ? "1 booking request is waiting"
            : `${requests.length} booking requests are waiting`,
        description: deadline
          ? `Answer by ${formatMoment(deadline)}, or the request expires.`
          : "Accept or decline before the request expires.",
        href: "/host/trips",
        action: "Answer",
        urgent: true,
      });
    }
    for (const trip of overview.bookings ?? []) {
      if (trip.status !== "IN_PROGRESS" || trip.earlyReturn?.status !== "REQUESTED") continue;
      items.push({
        id: `early-return-${trip.id}`,
        kind: "early-return",
        title: `${trip.renterFirstName ?? "A renter"} asks to return your ${carName(trip)} early`,
        description: `On ${day(trip.earlyReturn.returnDate)} instead of ${day(trip.earlyReturn.bookedReturnDate)}. Accept or decline before that day.`,
        href: `/host/trips/${trip.id}`,
        action: "Answer",
        urgent: true,
      });
    }
    if (unreadMessages > 0) {
      items.push({
        id: "messages",
        kind: "messages",
        title:
          unreadMessages === 1
            ? "1 unread message"
            : `${unreadMessages} unread messages`,
        description:
          "Renters wait for an answer. Quick replies keep your response time low.",
        href: "/host/messages",
        action: "Read",
        urgent: true,
      });
    }
    const balance = overview.balance;
    if (balance?.frozen) {
      items.push({
        id: "paused-payouts",
        kind: "paused-payouts",
        title: "Your payouts are paused",
        description:
          balance.frozenReason ??
          "We are looking into a trip. Your earnings keep adding up.",
        href: "/host/settings/payouts",
        action: "See why",
        urgent: false,
      });
    }
    const account = overview.payoutAccount;
    if (account && account.status !== "READY") {
      items.push({
        id: "payouts",
        kind: "payouts",
        title:
          account.status === "RESTRICTED"
            ? "Your payout account needs attention"
            : "Set up your payouts",
        description:
          account.status === "RESTRICTED"
            ? "Our payment provider needs more details before it can send your earnings."
            : "Tell our payment provider where to send your earnings.",
        href: "/host/settings/payouts",
        action: account.status === "RESTRICTED" ? "Fix it" : "Set up",
        urgent: account.status === "RESTRICTED",
      });
    }
    const missing = (overview.hostAccount?.missingForActivation ?? []).filter(
      (item) => item !== "PAYOUT_ACCOUNT",
    );
    if (overview.hostAccount?.status === "ONBOARDING" && missing.length > 0) {
      const profileOnly = missing.every(
        (item) => item === "PROFILE_PHOTO" || item === "PHONE_NUMBER",
      );
      items.push({
        id: "setup",
        kind: "setup",
        title: "Finish your host setup",
        description:
          "Your cars go live once your profile photo, mobile number and host agreement are done.",
        href: profileOnly ? "/host/settings/profile" : "/host/vehicles",
        action: "Finish",
        urgent: false,
      });
    }
    for (const listing of overview.listings ?? []) {
      if (listing.status === "IN_PROGRESS") {
        items.push({
          id: `listing-${listing.id}`,
          kind: "listing",
          title: `Finish listing your ${listingTitle(listing)}`,
          description: "Pick up where you left off; renters can't book it yet.",
          href: `/host/vehicles/${listing.id}/setup`,
          action: "Continue",
          urgent: false,
        });
      } else if (listing.status === "REMOVED") {
        items.push({
          id: `removed-${listing.id}`,
          kind: "removed",
          title: `We removed your ${listingTitle(listing)}`,
          description: "Renters can't find or book it. We emailed you why; ask us to look again if we got it wrong.",
          href: `/host/support/new?listingId=${listing.id}`,
          action: "Ask us",
          urgent: true,
        });
      } else if (listing.status === "PAUSED") {
        items.push({
          id: `paused-${listing.id}`,
          kind: "paused",
          title: `Your ${listingTitle(listing)} is paused`,
          description: "Renters can't find or book it until you resume it.",
          href: "/host/vehicles",
          action: "Resume",
          urgent: false,
        });
      }
      const damage = overview.damage[listing.id]?.length ?? 0;
      if (damage > 0) {
        items.push({
          id: `damage-${listing.id}`,
          kind: "damage",
          title: `${listingTitle(listing)}: ${plural(damage, "open damage report")}`,
          description:
            "Renters reported damage at check-in or check-out. Mark it repaired once it's fixed.",
          href: `/host/vehicles/${listing.id}/damage`,
          action: "Review",
          urgent: false,
        });
      }
    }
    return items;
  },
);

/** "4.8", "New" below 3 reviews (the rating isn't shown yet), or a dash. */
const ratingValue = (rating: RatingSummary | null) =>
  !rating || rating.reviewCount === 0
    ? "–"
    : rating.rating === null
      ? "New"
      : rating.rating.toFixed(1);

const ratingHint = (rating: RatingSummary) =>
  rating.reviewCount === 0
    ? "No reviews yet"
    : rating.rating === null
      ? `${ratingLabel(rating)}: your rating shows from 3 reviews`
      : `From ${rating.reviewCount === 1 ? "1 review" : `${rating.reviewCount} reviews`}`;

/** Earned this month, trips this month, utilization of the last 30 days and the rating. */
export const selectHeadline = createSelector(
  [selectOverview],
  (overview): StatTile[] => {
    const earnings = overview?.earnings;
    const performance = overview?.performance;
    const thisMonth = earnings?.thisMonth.amount ?? 0;
    const lastMonth = earnings?.lastMonth.amount ?? 0;
    const month = performance?.months.at(-1);
    return [
      {
        id: "earned",
        label: "Earned this month",
        value: earnings ? formatMoney(thisMonth, earnings.currency) : "–",
        hint: earnings
          ? lastMonth > 0
            ? `${thisMonth >= lastMonth ? "Up" : "Down"} ${Math.round((Math.abs(thisMonth - lastMonth) / lastMonth) * 100)}% on last month (${formatMoney(lastMonth, earnings.currency)})`
            : "After the platform fee, by pick-up day"
          : "Earnings aren't switched on yet",
        href: "/host/performance",
        trend:
          earnings && lastMonth > 0
            ? thisMonth >= lastMonth
              ? "up"
              : "down"
            : null,
      },
      {
        id: "trips",
        label: "Trips this month",
        value: String(month?.tripsStarted ?? 0),
        hint: performance
          ? `${plural(performance.trips.upcoming, "upcoming trip")}`
          : "–",
        href: "/host/trips",
        trend: null,
      },
      {
        id: "utilization",
        label: "Utilization, last 30 days",
        value: percent(performance?.last30Days.rate ?? null),
        hint: performance ? utilizationHint(performance.last30Days) : "–",
        href: "/host/performance",
        trend: null,
      },
      {
        id: "rating",
        label: "Rating",
        value: ratingValue(overview?.rating ?? null),
        hint: overview?.rating ? ratingHint(overview.rating) : "–",
        href: "/host/reviews",
        trend: null,
      },
    ];
  },
);

const PAYOUT_ACCOUNT_BADGE = {
  NOT_STARTED: { label: "Not set up", variant: "neutral-soft" },
  ONBOARDING: { label: "Not finished", variant: "warning-soft" },
  READY: { label: "Ready", variant: "success-soft" },
  RESTRICTED: { label: "Needs attention", variant: "destructive-soft" },
} as const;

const PAYOUT_STATUS = {
  REQUESTED: "On its way",
  SENT: "Sent",
  FAILED: "Delayed",
  OFFSET: "Paid what you owed",
} as const;

/** The host's money at a glance, or null when Balances isn't switched on. */
export const selectMoneySummary = createSelector(
  [selectOverview],
  (overview): MoneySummary | null => {
    const balance = overview?.balance;
    if (!balance) return null;
    const latest = [...(overview.payouts ?? [])].sort((a, b) =>
      b.requestedAt.localeCompare(a.requestedAt),
    )[0];
    return {
      pending: formatMoney(balance.pending.amount, balance.pending.currency),
      available: formatMoney(
        balance.available.amount,
        balance.available.currency,
      ),
      paidOut: formatMoney(balance.paidOut.amount, balance.paidOut.currency),
      owed:
        balance.owed.amount > 0
          ? formatMoney(balance.owed.amount, balance.owed.currency)
          : null,
      pausedReason: balance.frozen
        ? (balance.frozenReason ?? "We are looking into a trip")
        : null,
      latestPayout: latest
        ? {
            amount: formatMoney(latest.amount.amount, latest.amount.currency),
            date: day(latest.sentAt ?? latest.requestedAt),
            status: PAYOUT_STATUS[latest.status],
          }
        : null,
      payoutAccount: overview.payoutAccount
        ? PAYOUT_ACCOUNT_BADGE[overview.payoutAccount.status]
        : null,
    };
  },
);

const nextTripOf = (
  listing: Listing,
  bookings: Booking[],
  today: string,
): string | null => {
  const ofCar = bookings.filter((trip) => trip.listingId === listing.id);
  const current = ofCar.find((trip) => trip.status === "IN_PROGRESS");
  if (current) return `On a trip until ${day(current.endDate)}`;
  const next = ofCar
    .filter((trip) => trip.status === "CONFIRMED" && trip.endDate > today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
  if (!next) return null;
  return next.startDate < today
    ? `Pick-up was due ${day(next.startDate)}`
    : `Next trip ${dayFrom(next.startDate, today)}`;
};

/** The host's cars, delisted ones left out, with their next trip and open damage. */
export const selectDashboardCars = createSelector(
  [selectOverview, (_: RootState, today: string) => today],
  (overview, today): DashboardCar[] =>
    (overview?.listings ?? [])
      .filter((listing) => listing.status !== "DELISTED")
      .map((listing) => ({
        id: listing.id,
        name: listingTitle(listing),
        status: listing.status,
        thumbnailUrl:
          listing.photos.find((photo) => photo.processed)?.thumbnailUrl ?? null,
        nextTrip: nextTripOf(listing, overview?.bookings ?? [], today),
        openDamage: overview?.damage[listing.id]?.length ?? 0,
        href:
          listing.status === "IN_PROGRESS"
            ? `/host/vehicles/${listing.id}/setup`
            : `/host/calendar?car=${listing.id}`,
      })),
);

// ---------- Performance ----------

const selectPeriod = (state: RootState, months: number) =>
  state.dashboard.performance[months];

export const selectPerformancePeriod = createSelector(
  [selectPeriod],
  (period) => ({
    state: period?.state ?? "idle",
    error: period?.error ?? null,
    report: period?.report ?? null,
  }),
);

const sumUtilization = (items: Utilization[]): Utilization => {
  const bookedDays = items.reduce((sum, item) => sum + item.bookedDays, 0);
  const bookableDays = items.reduce((sum, item) => sum + item.bookableDays, 0);
  return {
    bookedDays,
    bookableDays,
    rate: bookableDays === 0 ? null : Math.min(1, bookedDays / bookableDays),
  };
};

const monthLabel = (month: string) => format(parseISO(`${month}-01`), "MMM");
const monthLongLabel = (month: string) =>
  format(parseISO(`${month}-01`), "MMMM yyyy");

/** The derived parts of a Performance report, ready to render. */
export function toPerformanceView(report: HostPerformanceReport) {
  const { performance, earnings } = report;
  const utilization = sumUtilization(
    performance.months.map((month) => month.utilization),
  );
  const bookingValue = performance.months.reduce(
    (sum, month) => sum + month.bookingValue,
    0,
  );
  const earned =
    earnings?.months.reduce((sum, month) => sum + month.earned.amount, 0) ??
    null;
  const tripsStarted = performance.months.reduce(
    (sum, month) => sum + month.tripsStarted,
    0,
  );
  const period =
    report.months === 1 ? "this month" : `the last ${report.months} months`;

  const tiles: StatTile[] = [
    {
      id: "earned",
      label: "Earned",
      value:
        earnings && earned !== null
          ? formatMoney(earned, earnings.currency)
          : "–",
      hint: earnings
        ? `Your share after the platform fee, ${period}`
        : "Earnings aren't switched on yet",
      href: null,
      trend: null,
    },
    {
      id: "trips",
      label: "Trips",
      value: String(tripsStarted),
      hint: `${plural(performance.trips.completed, "trip")} completed`,
      href: null,
      trend: null,
    },
    {
      id: "utilization",
      label: "Utilization",
      value: percent(utilization.rate),
      hint: utilizationHint(utilization),
      href: null,
      trend: null,
    },
    {
      id: "rate",
      label: "Average daily rate",
      value:
        utilization.bookedDays === 0
          ? "–"
          : money(bookingValue / utilization.bookedDays, performance.currency),
      hint: "What renters paid per booked day",
      href: null,
      trend: null,
    },
  ];

  const earningsChart: ChartMonth[] | null = earnings
    ? earnings.months.map((month) => ({
        month: monthLabel(month.month),
        label: monthLongLabel(month.month),
        value: month.earned.amount,
      }))
    : null;

  const utilizationChart: UtilizationMonth[] = performance.months.map(
    (month) => ({
      month: monthLabel(month.month),
      label: monthLongLabel(month.month),
      value:
        month.utilization.rate === null
          ? 0
          : Math.round(month.utilization.rate * 100),
      bookedDays: month.utilization.bookedDays,
      bookableDays: month.utilization.bookableDays,
    }),
  );

  const r = performance.reliability;
  const answered = r.accepted + r.declined;
  const reliability: ReliabilityRow[] = [
    {
      id: "acceptance",
      label: "Acceptance rate",
      value: percent(r.acceptanceRate),
      progress: r.acceptanceRate === null ? null : r.acceptanceRate * 100,
      goal: `Goal: ${percent(RELIABILITY_GOALS.acceptance)} or more`,
      onTrack:
        r.acceptanceRate === null
          ? null
          : r.acceptanceRate >= RELIABILITY_GOALS.acceptance,
      hint:
        r.requests === 0
          ? "No requests yet"
          : `${r.accepted} of ${r.accepted + r.declined + r.expired} requests accepted`,
    },
    {
      id: "response",
      label: "Response rate",
      value: percent(r.responseRate),
      progress: r.responseRate === null ? null : r.responseRate * 100,
      goal: `Goal: ${percent(RELIABILITY_GOALS.response)} or more`,
      onTrack:
        r.responseRate === null
          ? null
          : r.responseRate >= RELIABILITY_GOALS.response,
      hint:
        r.requests === 0
          ? "No requests yet"
          : `${plural(r.expired, "request")} expired without an answer`,
    },
    {
      id: "response-time",
      label: "Typical response time",
      value: formatResponseTime(r.medianResponseMinutes),
      progress: null,
      goal: "Within a few hours",
      onTrack:
        r.medianResponseMinutes === null
          ? null
          : r.medianResponseMinutes <= 4 * 60,
      hint:
        answered === 0
          ? "Once you answer a request"
          : "Half of your answers came faster than this",
    },
    {
      id: "cancellation",
      label: "Cancellation rate",
      value: percent(r.cancellationRate),
      progress: r.cancellationRate === null ? null : r.cancellationRate * 100,
      goal: `Goal: ${percent(RELIABILITY_GOALS.cancellation)} or less`,
      onTrack:
        r.cancellationRate === null
          ? null
          : r.cancellationRate <= RELIABILITY_GOALS.cancellation,
      hint:
        r.confirmedBookings === 0
          ? "No bookings yet"
          : `You cancelled ${r.hostCancellations} of ${plural(r.confirmedBookings, "booking")}`,
    },
  ];

  const t = performance.trips;
  const trips: CountRow[] = [
    { id: "completed", label: "Completed", value: t.completed },
    { id: "in-progress", label: "On a trip now", value: t.inProgress },
    { id: "upcoming", label: "Upcoming", value: t.upcoming },
    {
      id: "cancelled-host",
      label: "Cancelled by you",
      value: t.cancelledByHost,
    },
    {
      id: "cancelled-renter",
      label: "Cancelled by renters",
      value: t.cancelledByRenter,
    },
    { id: "declined", label: "Requests you declined", value: t.declined },
    { id: "expired", label: "Requests that expired", value: t.expired },
  ];

  const earnedByCar = new Map(
    (earnings?.cars ?? []).map((car) => [car.listingId, car.earned]),
  );
  const cars: CarPerformanceRow[] = performance.cars.map((car) => {
    const carEarned = earnedByCar.get(car.listingId);
    return {
      listingId: car.listingId,
      name: car.carName ?? "Your car",
      thumbnailUrl: car.thumbnailUrl,
      bookable: car.bookable,
      trips: car.tripsStarted,
      bookedDays: car.utilization.bookedDays,
      utilization: percent(car.utilization.rate),
      averageDailyRate:
        car.averageDailyRate === null
          ? "–"
          : money(car.averageDailyRate, performance.currency),
      earned: carEarned
        ? formatMoney(carEarned.amount, carEarned.currency)
        : earnings
          ? money(0, earnings.currency)
          : "–",
    };
  });

  return {
    tiles,
    earningsChart,
    currency: earnings?.currency ?? performance.currency,
    utilizationChart,
    reliability,
    reliabilitySince: day(r.since),
    rating: report.rating,
    trips,
    cars,
  };
}

export type PerformanceView = ReturnType<typeof toPerformanceView>;

/** The Performance tab for a number of months, ready to render (null until loaded). */
export const selectPerformanceView = createSelector(
  [selectPeriod],
  (period): PerformanceView | null =>
    period?.report ? toPerformanceView(period.report) : null,
);
