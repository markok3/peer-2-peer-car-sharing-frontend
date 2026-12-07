"use client";

import { toast } from "sonner";
import { useMobileNumberStep } from "./useMobileNumberStep";

/** Settings → Profile: the mobile number, with the same rules and texted code as the host step. */
export function useHostPhoneSettings() {
  const step = useMobileNumberStep(() => toast.success("Mobile number saved"));
  return {
    ...step,
    submitLabel: step.codeSent ? "Verify" : "Send code",
  };
}

