"use client";

import { Controller } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { StarRating, StarRatingInput } from "@/features/reviews";
import { useRateCase } from "../hooks/useRateCase";
import type { Satisfaction } from "../models/Satisfaction";

type RateCaseCardProps = { caseId: string; satisfaction: Satisfaction | null };

/** "How did we do?" once a request is solved; afterwards, the rating given. */
export function RateCaseCard({ caseId, satisfaction }: RateCaseCardProps) {
  const rate = useRateCase(caseId);

  if (satisfaction) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Thanks for your rating</CardTitle>
          <CardDescription className="flex flex-col gap-2">
            <StarRating value={satisfaction.rating} />
            {satisfaction.comment && <span className="whitespace-pre-wrap">{satisfaction.comment}</span>}
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>How did we do?</CardTitle>
        <CardDescription>Your rating helps us get better. Only our support team sees it.</CardDescription>
      </CardHeader>
      <CardContent>
        <form noValidate onSubmit={rate.onSubmit}>
          <FieldGroup>
            <Controller
              name="rating"
              control={rate.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="case-rating">Your rating</FieldLabel>
                  <StarRatingInput
                    id="case-rating"
                    label="Rate our support"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    invalid={fieldState.invalid}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name="comment"
              control={rate.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="case-rating-comment">Anything to add? (optional)</FieldLabel>
                  <Textarea id="case-rating-comment" rows={3} aria-invalid={fieldState.invalid} {...field} />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            {rate.errorMessage && (
              <Alert variant="error">
                <AlertDescription>{rate.errorMessage}</AlertDescription>
              </Alert>
            )}
            <Button type="submit" variant="outline" className="w-fit" disabled={rate.saving}>
              {rate.saving && <Spinner />} Send rating
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
