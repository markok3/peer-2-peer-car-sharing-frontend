"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch } from "@/store/hooks";
import { replySchema, type ReplyInput } from "../schemas/replySchema";
import { replyToReview } from "../store/reviewsThunks";

/** The host's public reply under a renter's review (once, never edited). */
export function useReplyForm(bookingId: string) {
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const form = useForm<ReplyInput>({ resolver: zodResolver(replySchema), defaultValues: { text: "" } });

  const onSubmit = form.handleSubmit(async ({ text }) => {
    setErrorMessage(null);
    try {
      await dispatch(replyToReview({ bookingId, text })).unwrap();
      toast.success("Reply posted under the review.");
      setOpen(false);
      form.reset();
    } catch (error) {
      applyServerErrors(form, error);
      setErrorMessage((error as ApiError).message ?? "Your reply couldn't be posted. Try again.");
    }
  });

  return { form, onSubmit, errorMessage, open, setOpen };
}
