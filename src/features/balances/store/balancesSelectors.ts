import { createSelector } from "@reduxjs/toolkit";
import { formatMoney, formatShortDate } from "@/lib/format";
import type { RootState } from "@/store/store";
import type { Money } from "../models/HostBalance";
import type { HostBalanceTile, HostEarning, HostEarningView } from "../models/HostEarning";

export const selectBalancesState = (state: RootState) => state.balances.state;
export const selectBalancesError = (state: RootState) => state.balances.error;
const selectBalance = (state: RootState) => state.balances.balance;
const selectEarnings = (state: RootState) => state.balances.earnings;

const money = (value: Money) => formatMoney(value.amount, value.currency);
const day = (iso: string) => formatShortDate(new Date(iso));

/** The host's balance as three labelled amounts. */
export const selectBalanceTiles = createSelector([selectBalance], (balance): HostBalanceTile[] =>
  balance
    ? [
        { label: "Pending", value: money(balance.pending), hint: "Released 3 days after each trip ends" },
        { label: "Available", value: money(balance.available), hint: "Ready for your next payout" },
        { label: "Paid out", value: money(balance.paidOut), hint: "Sent to your bank so far" },
      ]
    : [],
);

/** What the host owes after a refund of money already paid out, or null. */
export const selectOwed = createSelector([selectBalance], (balance) =>
  balance && balance.owed.amount > 0 ? money(balance.owed) : null,
);

export const selectBalanceFrozen = createSelector([selectBalance], (balance) => balance?.frozen ?? false);

function statusLabel(earning: HostEarning): string {
  switch (earning.status) {
    case "PENDING_TRIP":
      return "Trip not ended";
    case "IN_DISPUTE_WINDOW":
      return earning.releaseOn ? `Available ${day(earning.releaseOn)}` : "Pending";
    case "AVAILABLE":
      return "Available";
    case "PAID_OUT":
      return "Paid out";
    case "REVERSED":
      return "Refunded";
  }
}

/** The host's earnings, newest charge first, ready to show. */
export const selectEarningViews = createSelector([selectEarnings], (earnings): HostEarningView[] =>
  [...earnings]
    .sort((a, b) => b.chargedAt.localeCompare(a.chargedAt))
    .map((earning) => ({
      ...earning,
      car: earning.carName ?? "Your car",
      dates: earning.tripStart && earning.tripEnd ? `${day(earning.tripStart)} – ${day(earning.tripEnd)}` : "",
      price: money(earning.gross),
      feeLabel: `${money(earning.fee)} (${earning.feePercent}%)`,
      earned: money(earning.net),
      refundedLabel: earning.refunded.amount > 0 ? `${money(earning.refunded)} refunded to the renter` : null,
      statusLabel: statusLabel(earning),
    })),
);
