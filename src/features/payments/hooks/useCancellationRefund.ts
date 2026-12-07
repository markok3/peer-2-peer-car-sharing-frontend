"use client";

import { useEffect, useState } from "react";
import { getCancellationRefund } from "../api/paymentsApi";
import type { CancellationRefund } from "../models/CancellationRefund";

export type CancellationRefundState =
  | { state: "loading" }
  | { state: "ready"; refund: CancellationRefund }
  /** No payment for this booking (booked before payments) or it could not be loaded: say nothing about money. */
  | { state: "none" };

/** Asks the backend what cancelling this booking now would pay back, while `active` (the dialog is open). */
export function useCancellationRefund(bookingId: string, active: boolean): CancellationRefundState {
  const [result, setResult] = useState<CancellationRefundState>({ state: "loading" });

  useEffect(() => {
    if (!active) return;
    let current = true;
    getCancellationRefund(bookingId).then((response) => {
      if (!current) return;
      setResult(response.ok ? { state: "ready", refund: response.data } : { state: "none" });
    });
    return () => {
      current = false;
    };
  }, [bookingId, active]);

  return result;
}
