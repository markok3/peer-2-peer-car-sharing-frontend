"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch } from "@/store/hooks";
import type { RenterReviewDetails } from "../models/RenterReviewDetails";
import { renterReviewSchema, type RenterReviewInput } from "../schemas/renterReviewSchema";
import { saveRenterReview } from "../store/reviewsThunks";

/** The host's review of the renter: new (no stars chosen) or the saved one to change until it is published. */
export function useRenterReviewForm(bookingId: string, saved: RenterReviewDetails | null, onSaved: () => void) {
  const dispatch = useAppDispatch();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const form = useForm<RenterReviewInput>({
    resolver: zodResolver(renterReviewSchema),
    defaultValues: {
      rating: saved?.rating ?? 0,
      communication: saved?.communication ?? 0,
      cleanliness: saved?.cleanliness ?? 0,
      rulesFollowed: saved?.rulesFollowed ?? 0,
      comment: saved?.comment ?? "",
    },
  });

  const onSubmit = form.handleSubmit(async (review) => {
    setErrorMessage(null);
    try {
      const result = await dispatch(saveRenterReview({ bookingId, review })).unwrap();
      toast.success(
        result.status === "PUBLISHED"
          ? "Review published. You can now read the renter's review too."
          : "Review saved. It's published when the renter has written theirs, or when the review period ends.",
      );
      onSaved();
    } catch (error) {
      applyServerErrors(form, error);
      setErrorMessage((error as ApiError).message ?? "Your review couldn't be saved. Try again.");
    }
  });

  return { form, onSubmit, errorMessage };
}
