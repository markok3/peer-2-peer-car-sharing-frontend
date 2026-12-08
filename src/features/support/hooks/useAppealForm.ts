"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { AccountRestriction } from "@/models/AccountRestriction";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch } from "@/store/hooks";
import { supportCasePath, type SupportSide } from "../models/SupportSide";
import { appealSchema, type AppealInput } from "../schemas/appealSchema";
import { openAppeal } from "../store/supportThunks";

/** The appeal form: sends the appeal as a support request and goes to its page. */
export function useAppealForm(side: SupportSide, restriction: AccountRestriction) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const subject =
    restriction.kind === "TERMINATION" ? "Appeal of the closure of my account" : "Appeal of my account's suspension";
  const form = useForm<AppealInput>({ resolver: zodResolver(appealSchema), defaultValues: { subject, message: "" } });

  const onSubmit = form.handleSubmit(async (input) => {
    setErrorMessage(null);
    try {
      const supportCase = await dispatch(openAppeal(input)).unwrap();
      toast.success("Your appeal is with our team.");
      router.push(supportCasePath(side, supportCase.id));
    } catch (error) {
      applyServerErrors(form, error);
      setErrorMessage((error as ApiError).message ?? "Your appeal couldn't be sent. Try again.");
    }
  });

  return { form, onSubmit, errorMessage, saving: form.formState.isSubmitting };
}
