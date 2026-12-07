"use client";

import { useCallback, useState } from "react";
import { authorizeTripPayment, confirmTripAuthorization } from "../api/paymentsApi";
import type { TripAuthorization, TripAuthorizationRequest } from "../models/TripAuthorization";
import { authenticatePayment } from "../provider/paymentAuthentication";

export type TripPaymentStep = "idle" | "holding" | "bank";

export type TripPaymentOutcome = { ok: true; authorizationId: string } | { ok: false; message: string };

function outcomeOf(authorization: TripAuthorization): TripPaymentOutcome {
  if (authorization.status === "AUTHORIZED") return { ok: true, authorizationId: authorization.authorizationId };
  if (authorization.status === "PENDING") {
    return { ok: false, message: "Your bank is still checking the payment. Please try again in a moment." };
  }
  return { ok: false, message: authorization.failureReason ?? "Your bank declined this payment. Try another card." };
}

/**
 * Checkout's payment: the backend holds the trip's price on the chosen saved card (the price comes from the backend,
 * never from this page). When the bank asks, the renter confirms in the bank's window (3-D Secure) and the backend
 * reads the result from the payment provider. The renter then books with the returned authorization id; they are
 * only charged once the booking is confirmed.
 */
export function usePayForTrip() {
  const [step, setStep] = useState<TripPaymentStep>("idle");

  const pay = useCallback(async (request: TripAuthorizationRequest): Promise<TripPaymentOutcome> => {
    try {
      setStep("holding");
      const held = await authorizeTripPayment(request);
      if (!held.ok) return { ok: false, message: held.error.message };
      if (held.data.status !== "ACTION_REQUIRED" || !held.data.clientToken) return outcomeOf(held.data);

      setStep("bank");
      const authenticated = await authenticatePayment(held.data.clientToken);
      setStep("holding");
      const confirmed = await confirmTripAuthorization(held.data.authorizationId);
      if (!confirmed.ok) return { ok: false, message: confirmed.error.message };
      if (!authenticated.ok && confirmed.data.status !== "AUTHORIZED") {
        return { ok: false, message: authenticated.message };
      }
      return outcomeOf(confirmed.data);
    } finally {
      setStep("idle");
    }
  }, []);

  return {
    pay,
    step,
    /** The bank's window (3-D Secure) may be open over the page. */
    withBank: step === "bank",
  };
}
