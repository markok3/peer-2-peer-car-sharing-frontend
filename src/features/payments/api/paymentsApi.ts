"use server";

import { callApi, callPublicApi } from "@/lib/api/serverApi";
import type { ApiResult } from "@/lib/api/apiResult";
import type { CardSetup } from "../models/CardSetup";
import type { EarningsSummary, HostPayout, HostPayoutsOverview } from "../models/HostPayout";
import type { PaymentMethod } from "../models/PaymentMethod";
import type { PaymentsConfig } from "../models/PaymentsConfig";
import type { TripPayment } from "../models/TripPayment";

// Payments (backend module `payments`, docs/payments/payments-v3-plan-stripe-checked.md). The API is the in-house
// one: no payment provider's ids appear here.

/** Which provider's card fields to show (public, no keys). */
export async function getPaymentsConfig() {
  return callPublicApi<PaymentsConfig>("/v1/payments/config");
}

/** The renter's saved cards. */
export async function getPaymentMethods() {
  return callApi<PaymentMethod[]>("/v1/payments/me/payment-methods");
}

/** Starts saving a card: the provider's card fields confirm it with the returned token. */
export async function startCardSetup() {
  return callApi<CardSetup>("/v1/payments/me/card-setups", { method: "POST" });
}

/** Finishes saving the card once the provider confirmed it; returns all cards. */
export async function addPaymentMethod(setupId: string) {
  return callApi<PaymentMethod[]>("/v1/payments/me/payment-methods", { method: "POST", body: { setupId } });
}

export async function makeDefaultPaymentMethod(paymentMethodId: string) {
  return callApi<PaymentMethod[]>("/v1/payments/me/default-payment-method", {
    method: "PUT",
    body: { paymentMethodId },
  });
}

/** Removes a card (kept, removed, in the backend's history); returns the remaining cards. */
export async function removePaymentMethod(paymentMethodId: string) {
  return callApi<PaymentMethod[]>(`/v1/payments/me/payment-methods/${encodeURIComponent(paymentMethodId)}/removal`, {
    method: "POST",
  });
}

/** The renter's payment history, one entry per trip. */
export async function getTripPayments() {
  return callApi<TripPayment[]>("/v1/payments/me/trip-payments");
}

/** The host's earnings summary and payouts, in one call from the browser (server actions run one at a time). */
export async function getHostPayoutsOverview(): Promise<ApiResult<HostPayoutsOverview>> {
  const [earnings, payouts] = await Promise.all([
    callApi<EarningsSummary>("/v1/payments/host/earnings-summary"),
    callApi<HostPayout[]>("/v1/payments/host/payouts"),
  ]);
  if (!earnings.ok) return earnings;
  if (!payouts.ok) return payouts;
  return { ok: true, data: { earnings: earnings.data, payouts: payouts.data } };
}
