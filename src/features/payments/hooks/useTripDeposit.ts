"use client";

import { useCallback, useEffect, useState } from "react";
import { confirmTripDeposit, getTripDeposit, holdTripDeposit } from "../api/paymentsApi";
import type { SecurityDeposit } from "../models/SecurityDeposit";
import { authenticatePayment } from "../provider/paymentAuthentication";

export type TripDepositStep = "idle" | "holding" | "bank";

type Loaded = { state: "loading" } | { state: "none" } | { state: "ready"; deposit: SecurityDeposit };

/**
 * A trip's security deposit (security deposit v1). The renter puts it on hold on a saved card (or renews the hold);
 * the backend takes the amount from the booking. When the bank asks, the renter confirms in the bank's window
 * (3-D Secure) and the backend reads the result from the payment provider.
 */
export function useTripDeposit(bookingId: string) {
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });
  const [step, setStep] = useState<TripDepositStep>("idle");
  const [error, setError] = useState<string | null>(null);

  const show = useCallback((deposit: SecurityDeposit | null | undefined) => {
    setLoaded(deposit ? { state: "ready", deposit } : { state: "none" });
  }, []);

  useEffect(() => {
    let current = true;
    getTripDeposit(bookingId).then((response) => {
      if (current) show(response.ok ? response.data : null);
    });
    return () => {
      current = false;
    };
  }, [bookingId, show]);

  const reload = useCallback(async () => {
    const response = await getTripDeposit(bookingId);
    if (response.ok) show(response.data);
  }, [bookingId, show]);

  const settle = useCallback(
    (deposit: SecurityDeposit) => {
      show(deposit);
      if (deposit.status === "HELD" && !deposit.renewalNeeded) {
        setError(null);
      } else if (deposit.lastFailure) {
        setError(deposit.lastFailure);
      }
    },
    [show],
  );

  const hold = useCallback(
    async (paymentMethodId: string) => {
      setError(null);
      try {
        setStep("holding");
        const held = await holdTripDeposit(bookingId, paymentMethodId);
        if (!held.ok) {
          setError(held.error.message);
          return;
        }
        if (held.data.status !== "ACTION_REQUIRED" || !held.data.clientToken) {
          settle(held.data);
          return;
        }
        setStep("bank");
        const authenticated = await authenticatePayment(held.data.clientToken);
        setStep("holding");
        const confirmed = await confirmTripDeposit(bookingId);
        if (!confirmed.ok) {
          setError(confirmed.error.message);
          return;
        }
        settle(confirmed.data);
        if (!authenticated.ok && confirmed.data.status !== "HELD") setError(authenticated.message);
      } finally {
        setStep("idle");
      }
    },
    [bookingId, settle],
  );

  return {
    deposit: loaded.state === "ready" ? loaded.deposit : null,
    loading: loaded.state === "loading",
    step,
    error,
    hold,
    reload,
  };
}
