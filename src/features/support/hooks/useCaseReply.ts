"use client";

import type { KeyboardEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch } from "@/store/hooks";
import { caseMessageSchema, type CaseMessageInput } from "../schemas/caseMessageSchema";
import { sendCaseMessage } from "../store/supportThunks";

/** The message box under a case's thread: Enter sends, Shift+Enter adds a line. */
export function useCaseReply(caseId: string) {
  const dispatch = useAppDispatch();
  const form = useForm<CaseMessageInput>({ resolver: zodResolver(caseMessageSchema), defaultValues: { text: "" } });

  const onSubmit = form.handleSubmit(async ({ text }) => {
    try {
      await dispatch(sendCaseMessage({ caseId, text })).unwrap();
      form.reset({ text: "" });
    } catch (error) {
      applyServerErrors(form, error);
      toast.error((error as ApiError).message ?? "Your message wasn't sent. Try again.");
    }
  });

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void onSubmit();
    }
  };

  return { form, onSubmit, onKeyDown, sending: form.formState.isSubmitting };
}
