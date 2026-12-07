"use client";

import { toast } from "sonner";
import { useMobileNumberStep } from "./useMobileNumberStep";
import { usePayoutStep } from "./usePayoutStep";

/** Settings → Profile: the mobile number, with the same rules and texted code as the host step. */
export function useHostPhoneSettings() {
  const step = useMobileNumberStep(() => toast.success("Mobile number saved"));
  return {
    ...step,
    submitLabel: step.codeSent ? "Verify" : "Send code",
  };
}

/** Settings → Payouts: the bank account earnings are paid to (saved by Hosts until Payments takes it over). */
export function useHostPayoutSettings() {
  return usePayoutStep(() => toast.success("Payout account saved"));
}
