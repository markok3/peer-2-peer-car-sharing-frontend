"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch } from "@/store/hooks";
import { supportCasePath, type CaseAbout, type SupportSide } from "../models/SupportSide";
import { newCaseSchema, type NewCaseInput } from "../schemas/newCaseSchema";
import { openCase } from "../store/supportThunks";

/** The "Contact support" form: opens the request and goes to it in Messages (`onOpened` closes a dialog). */
export function useNewCaseForm(side: SupportSide, about: CaseAbout, onOpened?: () => void) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const form = useForm<NewCaseInput>({
    resolver: zodResolver(newCaseSchema),
    defaultValues: { topic: about.bookingId ? "TRIP_PROBLEM" : about.listingId ? "LISTING" : undefined, subject: "", message: "" },
  });
  const topic = useWatch({ control: form.control, name: "topic" });

  const onSubmit = form.handleSubmit(async (input) => {
    setErrorMessage(null);
    try {
      const supportCase = await dispatch(openCase({ input, about })).unwrap();
      toast.success("Your request is with our support team.");
      form.reset();
      onOpened?.();
      router.push(supportCasePath(side, supportCase.id));
    } catch (error) {
      applyServerErrors(form, error);
      setErrorMessage((error as ApiError).message ?? "Your request couldn't be sent. Try again.");
    }
  });

  return { form, onSubmit, errorMessage, topic, saving: form.formState.isSubmitting };
}
