"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import { driverLicenseSchema, type DriverLicenseInput, type DriverLicenseValues } from "../schemas/hostStepSchemas";
import { useHostAccount } from "./useHostAccount";

/** Step "Driver's license": the license as printed on the card. The full number is never shown back. */
export function useDriverLicenseStep(onSaved: () => void) {
  const host = useHostAccount();
  const saved = host.account?.driverLicense;
  const form = useForm<DriverLicenseInput, unknown, DriverLicenseValues>({
    resolver: zodResolver(driverLicenseSchema),
    defaultValues: {
      country: saved?.country ?? "MK",
      number: "",
      firstName: saved?.firstName ?? host.account?.firstName ?? "",
      lastName: saved?.lastName ?? host.account?.lastName ?? "",
      dateOfBirth: saved?.dateOfBirth ?? "",
      expiresOn: saved?.expiresOn ?? "",
    },
  });
  return {
    form,
    savedLastDigits: saved?.numberLastDigits ?? null,
    onSubmit: form.handleSubmit(async (values) => {
      try {
        await host.saveDriverLicense(values);
        onSaved();
      } catch (error) {
        applyServerErrors(form, error);
      }
    }),
    busy: host.busy || form.formState.isSubmitting,
    error: host.error?.message ?? null,
  };
}
