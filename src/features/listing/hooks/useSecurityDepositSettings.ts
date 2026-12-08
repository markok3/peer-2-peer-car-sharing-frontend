"use client";

import { useCallback, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { unwrap } from "@/lib/api/apiResult";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { ApiError } from "@/models/ApiError";
import { changeSecurityDeposit, getMyListing } from "../api/listingApi";
import type { Listing } from "../models/Listing";
import { securityDepositSchema, type SecurityDepositInput } from "../schemas/securityDepositSchema";

const SUGGESTED_DEPOSIT = "250";

/** The host's car, loaded once for its security deposit page (this page only, so no store); "Try again" reloads. */
export function useSecurityDepositSettings(listingId: string) {
  const [listing, setListing] = useState<Listing | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    unwrap(getMyListing(listingId))
      .then((loaded) => {
        if (current) setListing(loaded);
      })
      .catch((failure: ApiError) => {
        if (current) setError(failure);
      });
    return () => {
      current = false;
    };
  }, [listingId, attempt]);

  return {
    listing,
    loading: listing === null && error === null,
    error,
    retry: useCallback(() => {
      setError(null);
      setAttempt((count) => count + 1);
    }, []),
    saved: useCallback((next: Listing) => setListing(next), []),
  };
}

/** The deposit form: on or off, and the amount; saving changes it for trips booked from now on. */
export function useSecurityDepositForm(listing: Listing, onSaved: (next: Listing) => void) {
  const [formError, setFormError] = useState<string | null>(null);
  const currency = listing.dailyPrice?.currency ?? "EUR";
  const form = useForm<SecurityDepositInput>({
    resolver: zodResolver(securityDepositSchema),
    defaultValues: {
      required: listing.securityDeposit !== null,
      amount: listing.securityDeposit ? String(listing.securityDeposit.amount) : SUGGESTED_DEPOSIT,
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      const next = await unwrap(
        changeSecurityDeposit(listing.id, values.required ? { amount: Number(values.amount), currency } : null),
      );
      onSaved(next);
      form.reset({
        required: next.securityDeposit !== null,
        amount: next.securityDeposit ? String(next.securityDeposit.amount) : values.amount,
      });
      toast.success(values.required ? "Security deposit saved" : "Security deposit turned off");
    } catch (error) {
      applyServerErrors(form, error);
      setFormError((error as ApiError).message ?? "The security deposit could not be saved.");
    }
  });

  return {
    form,
    currency,
    required: useWatch({ control: form.control, name: "required" }),
    onSubmit,
    saving: form.formState.isSubmitting,
    formError,
  };
}
