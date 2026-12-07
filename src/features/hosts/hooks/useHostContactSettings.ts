"use client";

import { toast } from "sonner";
import { useMobileNumberStep } from "./useMobileNumberStep";

/** Settings → Profile: the mobile number, with the same rules (and SMS code, once turned on) as the host step. */
export function useHostPhoneSettings() {
  const step = useMobileNumberStep(() => toast.success("Mobile number saved"));
  return {
    ...step,
    submitLabel: step.verificationRequired ? (step.codeSent ? "Verify" : "Send code") : "Save",
  };
}
