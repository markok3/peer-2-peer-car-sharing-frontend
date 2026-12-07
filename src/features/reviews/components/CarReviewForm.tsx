"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useCarReviewForm } from "../hooks/useCarReviewForm";
import type { CarReviewDetails } from "../models/CarReviewDetails";
import { carCategories } from "../models/reviewCategories";
import { ReviewFormFields } from "./ReviewFormFields";

type CarReviewFormProps = {
  bookingId: string;
  hostName: string;
  saved: CarReviewDetails | null;
  onDone: () => void;
  onCancel?: () => void;
};

/** The renter reviews the car and its host (React Hook Form + zod, shadcn Field). */
export function CarReviewForm({ bookingId, hostName, saved, onDone, onCancel }: CarReviewFormProps) {
  const { form, onSubmit, errorMessage } = useCarReviewForm(bookingId, saved, onDone);
  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <ReviewFormFields
        control={form.control}
        idPrefix="car-review"
        overallLabel="How was your trip overall?"
        categories={carCategories}
        commentLabel={`Your review of the car and ${hostName}`}
        commentPlaceholder="What was great, and what could be better? Other renters read this."
      />
      {errorMessage && (
        <Alert variant="error">
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && <Spinner />} {saved ? "Save changes" : "Submit review"}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
