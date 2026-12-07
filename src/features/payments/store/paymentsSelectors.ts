import { createSelector } from "@reduxjs/toolkit";
import { formatMoney, formatShortDate } from "@/lib/format";
import type { RootState } from "@/store/store";
import type { PaymentMethodView } from "../models/PaymentMethod";
import type { TripPaymentView } from "../models/TripPayment";
import { brandName } from "../models/cardBrands";

export const selectMethodsState = (state: RootState) => state.payments.methodsState;
export const selectPendingMethodId = (state: RootState) => state.payments.pendingMethodId;
export const selectPaymentsError = (state: RootState) => state.payments.error;
export const selectTripPaymentsState = (state: RootState) => state.payments.tripPaymentsState;
export const selectPayoutsState = (state: RootState) => state.payments.payoutsState;
const selectMethods = (state: RootState) => state.payments.methods;
const selectTripPaymentList = (state: RootState) => state.payments.tripPayments;
const selectEarnings = (state: RootState) => state.payments.earnings;
const selectPayoutList = (state: RootState) => state.payments.payouts;

/** Saved cards, the default first, with their labels and whether they have expired. */
export const selectPaymentMethodViews = createSelector([selectMethods], (methods): PaymentMethodView[] => {
  const now = new Date();
  const thisMonth = now.getFullYear() * 12 + now.getMonth() + 1;
  return [...methods]
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
    .map((method) => ({
      ...method,
      label: `${brandName(method.brand)} •••• ${method.last4}`,
      expiry: `${String(method.expMonth).padStart(2, "0")}/${method.expYear}`,
      expired: method.expYear * 12 + method.expMonth < thisMonth,
    }));
});

function dateRange(start: string, end: string) {
  return `${formatShortDate(new Date(start))} – ${formatShortDate(new Date(end))}`;
}

/** The renter's payment history, newest first, ready to show. */
export const selectTripPaymentViews = createSelector([selectTripPaymentList], (payments): TripPaymentView[] =>
  [...payments]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((payment) => ({
      ...payment,
      dates: dateRange(payment.startDate, payment.endDate),
      total: formatMoney(payment.amount.amount, payment.amount.currency),
      refundedLabel:
        payment.refunded.amount > 0 ? `${formatMoney(payment.refunded.amount, payment.refunded.currency)} refunded` : null,
      cardLabel: payment.card ? `${brandName(payment.card.brand)} •••• ${payment.card.last4}` : "",
    })),
);

/** The host's earnings summary as three labelled amounts. */
export const selectEarningsTiles = createSelector([selectEarnings], (earnings) =>
  earnings
    ? [
        { label: "On the way", hint: "Trips that ended in the last 3 days", value: formatMoney(earnings.pending.amount, earnings.pending.currency) },
        { label: "Next payout", hint: "Ready to be paid out", value: formatMoney(earnings.available.amount, earnings.available.currency) },
        { label: "Paid out this year", hint: "Sent to your bank", value: formatMoney(earnings.paidOutThisYear.amount, earnings.paidOutThisYear.currency) },
      ]
    : [],
);

/** The host's payouts, newest first. */
export const selectPayoutViews = createSelector([selectPayoutList], (payouts) =>
  [...payouts]
    .sort((a, b) => (b.sentAt ?? "").localeCompare(a.sentAt ?? ""))
    .map((payout) => ({
      ...payout,
      total: formatMoney(payout.amount.amount, payout.amount.currency),
      date: payout.paidAt ?? payout.sentAt ? formatShortDate(new Date((payout.paidAt ?? payout.sentAt) as string)) : "—",
      trips: payout.tripCount === 1 ? "1 trip" : `${payout.tripCount} trips`,
    })),
);
