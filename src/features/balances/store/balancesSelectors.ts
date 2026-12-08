import { createSelector } from "@reduxjs/toolkit";
import { formatMoney, formatShortDate } from "@/lib/format";
import type { RootState } from "@/store/store";
import type { Money, PayoutPause } from "../models/HostBalance";
import type { HostBalanceTile, HostEarning, HostEarningView } from "../models/HostEarning";
import type { Payout, PayoutView } from "../models/Payout";

export const selectBalancesState = (state: RootState) => state.balances.state;
export const selectBalancesError = (state: RootState) => state.balances.error;
const selectBalance = (state: RootState) => state.balances.balance;
const selectEarnings = (state: RootState) => state.balances.earnings;
const selectPayoutList = (state: RootState) => state.balances.payouts;
export const selectPayoutAccount = (state: RootState) => state.balances.payoutAccount;
export const selectPayoutAccountState = (state: RootState) => state.balances.payoutAccountState;
export const selectPayoutAccountBusy = (state: RootState) => state.balances.payoutAccountBusy;
export const selectPayoutAccountError = (state: RootState) => state.balances.payoutAccountError;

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

/** Why payouts are paused (by staff, or while a renter's bank disputes a trip), or null. */
export const selectPayoutPause = createSelector([selectBalance], (balance): PayoutPause | null =>
  balance?.frozen
    ? {
        reason: balance.frozenReason ?? "We are looking into a trip",
        held: balance.underDispute.amount > 0 ? money(balance.underDispute) : null,
      }
    : null,
);

function statusLabel(earning: HostEarning): string {
  if (earning.underDispute) {
    return "Disputed";
  }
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
      dates:
        earning.kind === "CLAIM"
          ? "Damage claim"
          : earning.kind === "DEPOSIT"
            ? "Damage claim, from the deposit"
            : earning.tripStart && earning.tripEnd
            ? `${day(earning.tripStart)} – ${day(earning.tripEnd)}`
            : "",
      price: money(earning.gross),
      feeLabel: `${money(earning.fee)} (${earning.feePercent}%)`,
      earned: money(earning.net),
      refundedLabel: earning.refunded.amount > 0 ? `${money(earning.refunded)} refunded to the renter` : null,
      statusLabel: statusLabel(earning),
    })),
);

const PAYOUT_STATUS: Record<Payout["status"], string> = {
  REQUESTED: "On its way",
  SENT: "Sent",
  FAILED: "Delayed",
  OFFSET: "Paid what you owed",
};

/** The host's payouts, newest first, ready to show. */
export const selectPayoutViews = createSelector([selectPayoutList], (payouts): PayoutView[] =>
  [...payouts]
    .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt))
    .map((payout) => ({
      ...payout,
      car: payout.carName ?? "Your car",
      dates: payout.tripStart && payout.tripEnd ? `${day(payout.tripStart)} – ${day(payout.tripEnd)}` : "",
      total: money(payout.amount),
      date: day(payout.sentAt ?? payout.requestedAt),
      statusLabel: PAYOUT_STATUS[payout.status],
    })),
);
