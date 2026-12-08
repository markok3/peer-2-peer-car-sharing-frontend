"use client";

import { useCallback, useEffect, useState } from "react";
import { confirmClaimCharge, getClaimCharge, payClaimCharge } from "../api/paymentsApi";
import type { ClaimCharge } from "../models/ClaimCharge";
import { authenticatePayment } from "../provider/paymentAuthentication";

export type ClaimChargeStep = "idle" | "paying" | "bank";

type Loaded = { state: "loading" } | { state: "none" } | { state: "ready"; charge: ClaimCharge };

/**
 * Paying a damage claim (claims v2): the backend charges the chosen saved card (the amount comes from the claim,
 * never from this page). When the bank asks, the renter confirms in the bank's window (3-D Secure) and the backend
 * reads the result from the payment provider.
 */
export function useClaimCharge(claimId: string, onPaid?: () => void) {
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });
  const [step, setStep] = useState<ClaimChargeStep>("idle");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const response = await getClaimCharge(claimId);
    setLoaded(response.ok ? { state: "ready", charge: response.data } : { state: "none" });
  }, [claimId]);

  useEffect(() => {
    let current = true;
    getClaimCharge(claimId).then((response) => {
      if (current) setLoaded(response.ok ? { state: "ready", charge: response.data } : { state: "none" });
    });
    return () => {
      current = false;
    };
  }, [claimId]);

  const settle = useCallback(
    (charge: ClaimCharge) => {
      setLoaded({ state: "ready", charge });
      if (charge.status === "PAID") {
        setError(null);
        onPaid?.();
      } else if (charge.status === "DUE") {
        setError(charge.lastFailure ?? "Your bank declined this payment. Try another card.");
      } else if (charge.status === "PROCESSING" || charge.status === "PAYING") {
        setError(null);
      }
    },
    [onPaid],
  );

  const pay = useCallback(
    async (paymentMethodId: string) => {
      setError(null);
      try {
        setStep("paying");
        const paid = await payClaimCharge(claimId, paymentMethodId);
        if (!paid.ok) {
          setError(paid.error.message);
          return;
        }
        if (paid.data.status !== "ACTION_REQUIRED" || !paid.data.clientToken) {
          settle(paid.data);
          return;
        }
        setStep("bank");
        const authenticated = await authenticatePayment(paid.data.clientToken);
        setStep("paying");
        const confirmed = await confirmClaimCharge(claimId);
        if (!confirmed.ok) {
          setError(confirmed.error.message);
          return;
        }
        settle(confirmed.data);
        if (!authenticated.ok && confirmed.data.status !== "PAID") setError(authenticated.message);
      } finally {
        setStep("idle");
      }
    },
    [claimId, settle],
  );

  return {
    charge: loaded.state === "ready" ? loaded.charge : null,
    loading: loaded.state === "loading",
    step,
    error,
    pay,
    reload: load,
  };
}
