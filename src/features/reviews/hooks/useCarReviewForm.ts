"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch } from "@/store/hooks";
import type { CarReviewDetails } from "../models/CarReviewDetails";
import { carReviewSchema, type CarReviewInput } from "../schemas/carReviewSchema";
import { saveCarReview } from "../store/reviewsThunks";

/** The renter's review form: new (no stars chosen) or the saved review to change until it is published. */
export function useCarReviewForm(bookingId: string, saved: CarReviewDetails | null, onSaved: () => void) {
  const dispatch = useAppDispatch();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const form = useForm<CarReviewInput>({
    resolver: zodResolver(carReviewSchema),
    defaultValues: {
      rating: saved?.rating ?? 0,
      cleanliness: saved?.cleanliness ?? 0,
      maintenance: saved?.maintenance ?? 0,
      communication: saved?.communication ?? 0,
      convenience: saved?.convenience ?? 0,
      accuracy: saved?.accuracy ?? 0,
      comment: saved?.comment ?? "",
    },
  });

  const onSubmit = form.handleSubmit(async (review) => {
    setErrorMessage(null);
    try {
      const result = await dispatch(saveCarReview({ bookingId, review })).unwrap();
      toast.success(
        result.status === "PUBLISHED"
          ? "Review published. You can now read your host's review too."
          : "Review saved. It's published when your host has written theirs, or when the review period ends.",
      );
      onSaved();
    } catch (error) {
      applyServerErrors(form, error);
      setErrorMessage((error as ApiError).message ?? "Your review couldn't be saved. Try again.");
    }
  });

  return { form, onSubmit, errorMessage };
}
