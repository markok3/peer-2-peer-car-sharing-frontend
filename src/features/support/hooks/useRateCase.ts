"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch } from "@/store/hooks";
import { rateCaseSchema, type RateCaseInput } from "../schemas/rateCaseSchema";
import { rateCase } from "../store/supportThunks";

/** "How did we do?" on a solved request. */
export function useRateCase(caseId: string) {
  const dispatch = useAppDispatch();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const form = useForm<RateCaseInput>({
    resolver: zodResolver(rateCaseSchema),
    defaultValues: { rating: 0, comment: "" },
  });

  const onSubmit = form.handleSubmit(async (input) => {
    setErrorMessage(null);
    try {
      await dispatch(rateCase({ caseId, input })).unwrap();
      toast.success("Thanks for telling us.");
    } catch (error) {
      applyServerErrors(form, error);
      setErrorMessage((error as ApiError).message ?? "Your rating couldn't be saved. Try again.");
    }
  });

  return { form, onSubmit, errorMessage, saving: form.formState.isSubmitting };
}
