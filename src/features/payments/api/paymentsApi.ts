"use server";

import { callApi, callPublicApi } from "@/lib/api/serverApi";
import type { CancellationRefund } from "../models/CancellationRefund";
import type { CardSetup } from "../models/CardSetup";
import type { ClaimCharge } from "../models/ClaimCharge";
import type { MileageCharge } from "../models/MileageCharge";
import type { PaymentMethod } from "../models/PaymentMethod";
import type { PaymentsConfig } from "../models/PaymentsConfig";
import type { SecurityDeposit } from "../models/SecurityDeposit";
import type { TripAuthorization, TripAuthorizationRequest } from "../models/TripAuthorization";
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

/** Holds the trip's price on a saved card (the backend asks Booking for the price). */
export async function authorizeTripPayment(request: TripAuthorizationRequest) {
  return callApi<TripAuthorization>("/v1/payments/me/trip-authorizations", { method: "POST", body: request });
}

/** After 3-D Secure: the backend reads the hold back from the payment provider. */
export async function confirmTripAuthorization(authorizationId: string) {
  return callApi<TripAuthorization>(
    `/v1/payments/me/trip-authorizations/${encodeURIComponent(authorizationId)}/confirmation`,
    { method: "POST" },
  );
}

/** What the renter would get back if they cancelled this booking now (the backend's refund policy). */
export async function getCancellationRefund(bookingId: string) {
  return callApi<CancellationRefund>(
    `/v1/payments/me/bookings/${encodeURIComponent(bookingId)}/cancellation-refund`,
  );
}

/** The renter's payment history, one entry per trip. */
export async function getTripPayments() {
  return callApi<TripPayment[]>("/v1/payments/me/trip-payments");
}

const claimChargePath = (claimId: string) => `/v1/payments/me/claim-charges/${encodeURIComponent(claimId)}`;

/** What I owe for a damage claim and where paying it is (claims v2). */
export async function getClaimCharge(claimId: string) {
  return callApi<ClaimCharge>(claimChargePath(claimId));
}

/** Pays a damage claim with one of my saved cards; the amount always comes from the claim. */
export async function payClaimCharge(claimId: string, paymentMethodId: string) {
  return callApi<ClaimCharge>(`${claimChargePath(claimId)}/payment`, { method: "POST", body: { paymentMethodId } });
}

/** After 3-D Secure: the backend reads the payment from the provider. */
export async function confirmClaimCharge(claimId: string) {
  return callApi<ClaimCharge>(`${claimChargePath(claimId)}/confirmation`, { method: "POST" });
}

/** A trip's extra kilometres charge, for its renter or host (extra mileage v1); no content when there is none. */
export async function getMileageCharge(bookingId: string) {
  return callApi<MileageCharge | null>(`/v1/payments/mileage-charges/${encodeURIComponent(bookingId)}`);
}

/** My extra kilometres charges (as a renter what I owe, as a host what my renters owe), newest first. */
export async function getMileageCharges() {
  return callApi<MileageCharge[]>("/v1/payments/mileage-charges");
}

const myMileageChargePath = (bookingId: string) =>
  `/v1/payments/me/mileage-charges/${encodeURIComponent(bookingId)}`;

/** Pays a trip's extra kilometres with one of my saved cards; the amount always comes from the charge. */
export async function payMileageCharge(bookingId: string, paymentMethodId: string) {
  return callApi<MileageCharge>(`${myMileageChargePath(bookingId)}/payment`, {
    method: "POST",
    body: { paymentMethodId },
  });
}

/** After the bank's window (3-D Secure): the backend reads the result from the payment provider. */
export async function confirmMileageCharge(bookingId: string) {
  return callApi<MileageCharge>(`${myMileageChargePath(bookingId)}/confirmation`, { method: "POST" });
}

/** Disputes a trip's extra kilometres: our team compares the odometer photos and decides. */
export async function disputeMileageCharge(bookingId: string, reason: string) {
  return callApi<MileageCharge>(`${myMileageChargePath(bookingId)}/dispute`, { method: "POST", body: { reason } });
}

/** A trip's security deposit, for its renter or host (security deposit v1); no content when the car asks for none. */
export async function getTripDeposit(bookingId: string) {
  return callApi<SecurityDeposit | null>(`/v1/payments/trip-deposits/${encodeURIComponent(bookingId)}`);
}

const myTripDepositPath = (bookingId: string) => `/v1/payments/me/trip-deposits/${encodeURIComponent(bookingId)}`;

/** Puts the deposit on hold on one of my saved cards, or renews the hold; the amount comes from the booking. */
export async function holdTripDeposit(bookingId: string, paymentMethodId: string) {
  return callApi<SecurityDeposit>(`${myTripDepositPath(bookingId)}/hold`, { method: "POST", body: { paymentMethodId } });
}

/** After my bank's confirmation (3-D Secure): reads the hold again from the payment provider. */
export async function confirmTripDeposit(bookingId: string) {
  return callApi<SecurityDeposit>(`${myTripDepositPath(bookingId)}/confirmation`, { method: "POST" });
}
