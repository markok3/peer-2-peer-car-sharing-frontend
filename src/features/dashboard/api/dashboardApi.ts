"use server";

import type { HostBalance, Payout, PayoutAccount } from "@/features/balances";
import type { Booking } from "@/features/booking";
import type { HostAccount } from "@/features/hosts";
import type { CarDamage } from "@/features/inspections";
import type { Listing } from "@/features/listing";
import type { RatingSummary } from "@/features/reviews";
import type { ApiResult } from "@/lib/api/apiResult";
import { callApi, callPublicApi } from "@/lib/api/serverApi";
import type { EarningsHistory } from "../models/EarningsHistory";
import type { HostDashboard, HostPerformanceReport } from "../models/HostDashboard";
import type { HostPerformance } from "../models/HostPerformance";

// The host portal's Dashboard and Performance tabs (backend: docs/host-portal/host-dashboard-v1-research-and-plan.md).
// Each module answers from its own data; these server actions fan out on the server, so the browser makes one call
// (server actions run one at a time). The frontend's server is the backend-for-frontend: no backend module asks
// the others.

const orNull = <T>(result: ApiResult<T>): T | null => (result.ok ? result.data : null);

/** Cars whose damage register the dashboard checks: those that are or were listed. */
const listed = (listing: Listing) => listing.status === "ACTIVE" || listing.status === "PAUSED";

/** Everything the Dashboard shows. Fails only when the host's trips can't be loaded; other parts may be missing. */
export async function getHostDashboard(): Promise<ApiResult<HostDashboard>> {
  const [bookings, listings, hostAccount, balance, payoutAccount, payouts, earnings, performance, rating] =
    await Promise.all([
      callApi<Booking[]>("/v1/bookings/mine?role=HOST"),
      callApi<Listing[]>("/v1/listings/mine"),
      callApi<HostAccount>("/v1/hosts/me"),
      callApi<HostBalance>("/v1/balances/me"),
      callApi<PayoutAccount>("/v1/balances/me/payout-account"),
      callApi<Payout[]>("/v1/balances/me/payouts"),
      callApi<EarningsHistory>("/v1/balances/me/earnings-history?months=1"),
      callApi<HostPerformance>("/v1/host-performance?months=1"),
      callApi<RatingSummary>("/v1/car-reviews/mine/rating"),
    ]);
  if (!bookings.ok) {
    return bookings;
  }
  // No account yet: linking the login at sign-in failed (see the hosts feature's getMyHostAccount); link it now.
  const account =
    !hostAccount.ok && hostAccount.error.status === 404
      ? await callApi<HostAccount>("/v1/hosts/me", { method: "PUT" })
      : hostAccount;
  const cars = (orNull(listings) ?? []).filter(listed);
  const damage = await Promise.all(
    cars.map((car) => callPublicApi<CarDamage[]>(`/v1/car-damages?listingId=${encodeURIComponent(car.id)}`)),
  );
  return {
    ok: true,
    data: {
      bookings: bookings.data,
      listings: orNull(listings),
      hostAccount: orNull(account),
      balance: orNull(balance),
      payoutAccount: orNull(payoutAccount),
      payouts: orNull(payouts),
      damage: Object.fromEntries(cars.map((car, index) => [car.id, orNull(damage[index]) ?? []])),
      earnings: orNull(earnings),
      performance: orNull(performance),
      rating: orNull(rating),
    },
  };
}

/** The Performance tab for the last `months` calendar months (1 to 24, the current one included). */
export async function getHostPerformanceReport(months: number): Promise<ApiResult<HostPerformanceReport>> {
  const [performance, earnings, rating] = await Promise.all([
    callApi<HostPerformance>(`/v1/host-performance?months=${months}`),
    callApi<EarningsHistory>(`/v1/balances/me/earnings-history?months=${months}`),
    callApi<RatingSummary>("/v1/car-reviews/mine/rating"),
  ]);
  if (!performance.ok) {
    return performance;
  }
  return { ok: true, data: { months, performance: performance.data, earnings: orNull(earnings), rating: orNull(rating) } };
}
