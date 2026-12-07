import type { HostBalance, Payout, PayoutAccount } from "@/features/balances";
import type { Booking } from "@/features/booking";
import type { HostAccount } from "@/features/hosts";
import type { CarDamage } from "@/features/inspections";
import type { Listing } from "@/features/listing";
import type { RatingSummary } from "@/features/reviews";
import type { EarningsHistory } from "./EarningsHistory";
import type { HostPerformance } from "./HostPerformance";

/**
 * Everything the host's Dashboard shows, loaded in one server action that fans out on the server. Each part is null
 * when its module could not answer (switched off, a 404, an error): the rest still shows.
 */
export type HostDashboard = {
  bookings: Booking[] | null;
  listings: Listing[] | null;
  hostAccount: HostAccount | null;
  balance: HostBalance | null;
  payoutAccount: PayoutAccount | null;
  payouts: Payout[] | null;
  /** Known (not repaired) damage per listing id. */
  damage: Record<string, CarDamage[]>;
  /** This month and last month. */
  earnings: EarningsHistory | null;
  /** This month, the last 30 days and the trips under way and upcoming. */
  performance: HostPerformance | null;
  /** The host's rating over all their cars' shown reviews. */
  rating: RatingSummary | null;
};

/** The Performance tab's data for a number of months. */
export type HostPerformanceReport = {
  months: number;
  performance: HostPerformance;
  /** Null when the Balances module could not answer: the tab then shows no money. */
  earnings: EarningsHistory | null;
  /** All time, not per period; null when the Reviews module could not answer. */
  rating: RatingSummary | null;
};

export type DashboardLoadState = "idle" | "loading" | "ready" | "error";
