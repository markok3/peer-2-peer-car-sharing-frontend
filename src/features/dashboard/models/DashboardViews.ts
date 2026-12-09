import type { ListingStatus } from "@/features/listing";

/** A headline number with a short hint under it. */
export type StatTile = {
  id: string;
  label: string;
  value: string;
  hint: string;
  href: string | null;
  /** Compared with the period before: up, down or no comparison. */
  trend: "up" | "down" | null;
};

export type AttentionKind = "requests" | "early-return" | "messages" | "setup" | "payouts" | "paused-payouts" | "listing" | "paused" | "removed" | "damage";

/** Something the host should act on, most urgent first. */
export type AttentionItem = {
  id: string;
  kind: AttentionKind;
  title: string;
  description: string;
  href: string;
  action: string;
  urgent: boolean;
};

export type AgendaEntry = {
  id: string;
  kind: "pick-up" | "return";
  /** The day has passed and the trip has not moved on (not started, not ended). */
  overdue: boolean;
  car: string;
  renter: string | null;
  thumbnailUrl: string | null;
  dates: string;
  href: string;
};

/** Pick-ups and returns of one day: "Today", "Tomorrow", "Fri 11 Dec", or "Overdue". */
export type AgendaDay = { key: string; label: string; entries: AgendaEntry[] };

export type MoneySummary = {
  pending: string;
  available: string;
  paidOut: string;
  owed: string | null;
  pausedReason: string | null;
  latestPayout: { amount: string; date: string; status: string } | null;
  payoutAccount: { label: string; variant: "success-soft" | "warning-soft" | "neutral-soft" | "destructive-soft" } | null;
};

export type DashboardCar = {
  id: string;
  name: string;
  status: ListingStatus;
  thumbnailUrl: string | null;
  /** "On a trip until 12 Dec", "Next trip 14 Dec", or null. */
  nextTrip: string | null;
  openDamage: number;
  href: string;
};

export type ChartMonth = { month: string; label: string; value: number };

export type UtilizationMonth = ChartMonth & { bookedDays: number; bookableDays: number };

export type ReliabilityRow = {
  id: string;
  label: string;
  value: string;
  /** 0 to 100 for the progress bar, or null when there is nothing to show. */
  progress: number | null;
  goal: string;
  /** Whether the host meets the goal; null without data. */
  onTrack: boolean | null;
  hint: string;
};

export type CountRow = { id: string; label: string; value: number };

export type CarPerformanceRow = {
  listingId: string;
  name: string;
  thumbnailUrl: string | null;
  bookable: boolean;
  trips: number;
  bookedDays: number;
  utilization: string;
  averageDailyRate: string;
  earned: string;
};
