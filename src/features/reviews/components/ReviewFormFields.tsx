"use client";

import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { StarRatingInput } from "./StarRatingInput";

type Category = { readonly name: string; readonly label: string; readonly hint: string };

type ReviewFormFieldsProps<T extends FieldValues> = {
  control: Control<T>;
  idPrefix: string;
  overallLabel: string;
  categories: readonly Category[];
  commentLabel: string;
  commentPlaceholder: string;
};

/** The fields both review forms share: overall stars, one row of stars per category, and the comment. */
export function ReviewFormFields<T extends FieldValues>({
  control,
  idPrefix,
  overallLabel,
  categories,
  commentLabel,
  commentPlaceholder,
}: ReviewFormFieldsProps<T>) {
  return (
    <FieldGroup>
      <Controller
        name={"rating" as Path<T>}
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`${idPrefix}-rating`}>{overallLabel}</FieldLabel>
            <StarRatingInput
              id={`${idPrefix}-rating`}
              label={overallLabel}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              invalid={fieldState.invalid}
            />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {categories.map((category) => (
          <Controller
            key={category.name}
            name={category.name as Path<T>}
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`${idPrefix}-${category.name}`}>{category.label}</FieldLabel>
                <FieldDescription>{category.hint}</FieldDescription>
                <StarRatingInput
                  id={`${idPrefix}-${category.name}`}
                  label={category.label}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        ))}
      </div>
      <Controller
        name={"comment" as Path<T>}
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`${idPrefix}-comment`}>{commentLabel}</FieldLabel>
            <Textarea
              id={`${idPrefix}-comment`}
              rows={5}
              placeholder={commentPlaceholder}
              aria-invalid={fieldState.invalid}
              {...field}
            />
            <FieldDescription>
              Optional for 4 and 5 stars; for 1 to 3 stars, say what went wrong (at least 25 characters). Up to 1,000
              characters. No names, phone numbers or addresses.
            </FieldDescription>
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
    </FieldGroup>
  );
}
