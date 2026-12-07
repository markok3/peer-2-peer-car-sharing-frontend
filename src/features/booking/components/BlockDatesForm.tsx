"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { addMonths, parseISO } from "date-fns";
import { Ban } from "lucide-react";
import { DatePicker } from "@/components/forms/DatePicker";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import { blockDatesSchema, type BlockDatesInput } from "../schemas/blockDatesSchema";

type BlockDatesFormProps = {
  firstDay: string;
  lastDay: string;
  today: string;
  onBlock: (values: BlockDatesInput) => Promise<unknown>;
};

/** "Block these days": the range (from the calendar, adjustable), an optional note, and Block. */
export function BlockDatesForm({ firstDay, lastDay, today, onBlock }: BlockDatesFormProps) {
  const form = useForm<BlockDatesInput>({
    resolver: zodResolver(blockDatesSchema(today)),
    defaultValues: { firstDay, lastDay, note: "" },
  });

  useEffect(() => {
    form.reset({ firstDay, lastDay, note: form.getValues("note") });
  }, [form, firstDay, lastDay]);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await onBlock(values);
    } catch (error) {
      applyServerErrors(form, error);
    }
  });

  const start = parseISO(today);
  const end = addMonths(start, 18);
  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
      <FieldGroup className="grid gap-4 sm:grid-cols-2">
        <Controller
          name="firstDay"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="block-first">First day</FieldLabel>
              <DatePicker
                id="block-first"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                startMonth={start}
                endMonth={end}
                disabledDays={{ before: start }}
                invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="lastDay"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="block-last">Last day</FieldLabel>
              <DatePicker
                id="block-last"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                startMonth={start}
                endMonth={end}
                disabledDays={{ before: start }}
                invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      </FieldGroup>
      <Controller
        name="note"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="block-note">Note (optional)</FieldLabel>
            <Textarea id="block-note" rows={2} placeholder="Family trip" aria-invalid={fieldState.invalid} {...field} />
            <FieldDescription>Only you see it.</FieldDescription>
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <Button type="submit" disabled={form.formState.isSubmitting}>
        {form.formState.isSubmitting ? <Spinner /> : <Ban />} Block these days
      </Button>
    </form>
  );
}
