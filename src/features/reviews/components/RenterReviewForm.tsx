"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useRenterReviewForm } from "../hooks/useRenterReviewForm";
import type { RenterReviewDetails } from "../models/RenterReviewDetails";
import { renterCategories } from "../models/reviewCategories";
import { ReviewFormFields } from "./ReviewFormFields";

type RenterReviewFormProps = {
  bookingId: string;
  renterName: string;
  saved: RenterReviewDetails | null;
  onDone: () => void;
  onCancel?: () => void;
};

/** The host reviews the renter (React Hook Form + zod, shadcn Field). */
export function RenterReviewForm({ bookingId, renterName, saved, onDone, onCancel }: RenterReviewFormProps) {
  const { form, onSubmit, errorMessage } = useRenterReviewForm(bookingId, saved, onDone);
  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <ReviewFormFields
        control={form.control}
        idPrefix="renter-review"
        overallLabel={`How was ${renterName} as a renter?`}
        categories={renterCategories}
        commentLabel={`Your review of ${renterName}`}
        commentPlaceholder="Would you rent to them again? Other hosts read this when they ask to book."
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
