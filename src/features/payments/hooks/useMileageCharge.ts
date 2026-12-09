"use client";

import { useCallback, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import { confirmMileageCharge, disputeMileageCharge, getMileageCharge, payMileageCharge } from "../api/paymentsApi";
import type { MileageCharge } from "../models/MileageCharge";
import { authenticatePayment } from "../provider/paymentAuthentication";
import { mileageDisputeSchema, type MileageDisputeInput } from "../schemas/mileageDisputeSchema";

export type MileageChargeStep = "idle" | "paying" | "bank";

type Loaded = { state: "loading" } | { state: "none" } | { state: "ready"; charge: MileageCharge };

/**
 * A trip's extra kilometres (extra mileage v1). Charged automatically when the renter agreed at checkout; otherwise,
 * or when the bank refused, the renter pays it with a saved card (the amount always comes from the charge) and
 * confirms in the bank's window when asked (3-D Secure). Until `disputeUntil` the renter may dispute it once.
 */
export function useMileageCharge(bookingId: string) {
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });
  const [step, setStep] = useState<MileageChargeStep>("idle");
  const [error, setError] = useState<string | null>(null);
  const dispute = useForm<MileageDisputeInput>({
    resolver: zodResolver(mileageDisputeSchema),
    defaultValues: { reason: "" },
  });

  const show = useCallback((charge: MileageCharge | null | undefined) => {
    setLoaded(charge ? { state: "ready", charge } : { state: "none" });
  }, []);

  useEffect(() => {
    let current = true;
    getMileageCharge(bookingId).then((response) => {
      if (current) show(response.ok ? response.data : null);
    });
    return () => {
      current = false;
    };
  }, [bookingId, show]);

  const reload = useCallback(async () => {
    const response = await getMileageCharge(bookingId);
    if (response.ok) show(response.data);
  }, [bookingId, show]);

  const settle = useCallback(
    (charge: MileageCharge) => {
      show(charge);
      if (charge.status === "PAID") setError(null);
      else if (charge.status === "DUE") setError(charge.lastFailure ?? "Your bank declined this payment. Try another card.");
    },
    [show],
  );

  const pay = useCallback(
    async (paymentMethodId: string) => {
      setError(null);
      try {
        setStep("paying");
        const paid = await payMileageCharge(bookingId, paymentMethodId);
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
        const confirmed = await confirmMileageCharge(bookingId);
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
    [bookingId, settle],
  );

  const submitDispute = dispute.handleSubmit(async (values) => {
    const response = await disputeMileageCharge(bookingId, values.reason);
    if (!response.ok) {
      applyServerErrors(dispute, response.error);
      dispute.setError("root", { message: response.error.message ?? "The dispute could not be sent." });
      return;
    }
    show(response.data);
    dispute.reset();
    toast.success("Dispute sent. Our team checks the odometer photos and lets you both know.");
  });

  return {
    charge: loaded.state === "ready" ? loaded.charge : null,
    loading: loaded.state === "loading",
    step,
    error,
    pay,
    reload,
    dispute,
    submitDispute,
  };
}
