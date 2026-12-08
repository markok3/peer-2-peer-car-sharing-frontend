"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch } from "@/store/hooks";
import { answerClaimSchema, type AnswerClaimInput } from "../schemas/answerClaimSchema";
import { claimCommentSchema, type ClaimCommentInput } from "../schemas/claimCommentSchema";
import { answerClaim, commentOnClaim, withdrawClaim } from "../store/claimsThunks";

/** Renter: accept the claim, or dispute it and say why (then our team decides). */
export function useAnswerClaimForm(claimId: string) {
  const dispatch = useAppDispatch();
  const form = useForm<AnswerClaimInput>({
    resolver: zodResolver(answerClaimSchema),
    defaultValues: { answer: undefined, comment: "" } as unknown as AnswerClaimInput,
  });
  const answer = useWatch({ control: form.control, name: "answer" });

  const onSubmit = form.handleSubmit(async (input) => {
    try {
      await dispatch(answerClaim({ claimId, input })).unwrap();
      toast.success(
        input.answer === "ACCEPT"
          ? "You accepted the claim. Our support team will contact you about paying it."
          : "You disputed the claim. Our team will look at both sides and decide.",
      );
    } catch (error) {
      applyServerErrors(form, error);
      toast.error((error as ApiError).message ?? "Your answer wasn't sent. Try again.");
    }
  });

  return { form, onSubmit, disputing: answer === "DISPUTE", saving: form.formState.isSubmitting };
}

/** A comment under the claim's history, for the other side and our team. */
export function useClaimComment(claimId: string) {
  const dispatch = useAppDispatch();
  const form = useForm<ClaimCommentInput>({ resolver: zodResolver(claimCommentSchema), defaultValues: { text: "" } });

  const onSubmit = form.handleSubmit(async ({ text }) => {
    try {
      await dispatch(commentOnClaim({ claimId, text })).unwrap();
      form.reset({ text: "" });
    } catch (error) {
      applyServerErrors(form, error);
      toast.error((error as ApiError).message ?? "Your comment wasn't sent. Try again.");
    }
  });

  return { form, onSubmit, sending: form.formState.isSubmitting };
}

/** Host: withdraws the claim (the renter is emailed). */
export function useWithdrawClaim(claimId: string) {
  const dispatch = useAppDispatch();
  return () =>
    dispatch(withdrawClaim(claimId))
      .unwrap()
      .then(() => toast.success("Claim withdrawn. We let the renter know."))
      .catch((error: ApiError) => toast.error(error.message ?? "The claim wasn't withdrawn. Try again."));
}
