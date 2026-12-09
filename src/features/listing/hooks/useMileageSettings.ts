"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { unwrap } from "@/lib/api/apiResult";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { ApiError } from "@/models/ApiError";
import { changeMileage } from "../api/listingApi";
import type { Listing } from "../models/Listing";
import { mileageDefaults, mileageSchema, toMileageRequest, type MileageInput } from "../schemas/mileageSchema";

/** The car, loaded once for its mileage page: the same loader as the deposit page (this page only, so no store). */
export { useSecurityDepositSettings as useMileageSettings } from "./useSecurityDepositSettings";

/** Extra mileage v1: unlimited, or the kilometres a day and the fee per extra km, for trips booked from now on. */
export function useMileageForm(listing: Listing, onSaved: (next: Listing) => void) {
  const [formError, setFormError] = useState<string | null>(null);
  const currency = listing.dailyPrice?.currency ?? "EUR";
  const form = useForm<MileageInput>({
    resolver: zodResolver(mileageSchema),
    defaultValues: mileageDefaults(listing.rentalTerms),
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      const next = await unwrap(changeMileage(listing.id, toMileageRequest(values, currency)));
      onSaved(next);
      form.reset(mileageDefaults(next.rentalTerms));
      toast.success(values.limited ? "Kilometre allowance saved" : "Unlimited kilometres saved");
    } catch (error) {
      applyServerErrors(form, error);
      setFormError((error as ApiError).message ?? "The kilometre allowance could not be saved.");
    }
  });

  return { form, currency, onSubmit, saving: form.formState.isSubmitting, formError };
}
