"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import { mobileNumberSchema, normalizePhone, type MobileNumberInput } from "../schemas/hostStepSchemas";
import { useHostAccount } from "./useHostAccount";

/**
 * Step "Mobile number": a code is texted to the number first, and the number is saved with it. Locally the backend's
 * fake provider texts nothing; the code is in its log, or 000000 (PHONE_VERIFICATION_FIXED_CODE).
 */
export function useMobileNumberStep(onSaved: () => void) {
  const host = useHostAccount();
  const savedNumber = host.account?.phoneNumber ?? null;
  const [codeSent, setCodeSent] = useState(false);
  const form = useForm<MobileNumberInput>({
    resolver: zodResolver(mobileNumberSchema),
    defaultValues: { phoneNumber: savedNumber ?? "", code: "", codeSent: false },
  });

  async function sendCode() {
    const valid = await form.trigger("phoneNumber");
    if (!valid) return;
    try {
      await host.sendPhoneCode(normalizePhone(form.getValues("phoneNumber")));
      setCodeSent(true);
      form.setValue("codeSent", true);
      form.setValue("code", "");
    } catch (error) {
      applyServerErrors(form, error);
    }
  }

  const onSubmit = form.handleSubmit(async (values) => {
    const number = normalizePhone(values.phoneNumber);
    if (number === savedNumber) {
      onSaved();
      return;
    }
    if (!codeSent) {
      await sendCode();
      return;
    }
    try {
      await host.verifyPhone(number, values.code);
      onSaved();
    } catch (error) {
      applyServerErrors(form, error);
    }
  });

  return {
    form,
    onSubmit,
    codeSent,
    sendCode,
    changeNumber() {
      setCodeSent(false);
      form.setValue("codeSent", false);
      form.setValue("code", "");
      host.clearError();
    },
    savedNumber,
    continueLabel: codeSent ? "Verify" : "Send code",
    busy: host.busy || form.formState.isSubmitting,
    error: host.error?.message ?? null,
  };
}
