"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import type { CancelBookingRequest } from "../models/CancelBookingRequest";
import type { Booking } from "../models/Booking";
import { hostCancellationReasons } from "../models/cancellationReasons";
import { formatTripDate } from "../models/tripDates";
import { cancelTripSchema, type CancelTripInput } from "../schemas/cancelTripSchema";

type CancelTripDialogProps = {
  trip: Booking;
  onCancel: (request: CancelBookingRequest) => Promise<unknown>;
  /** Opens the dialog right away (the host came from the calendar to free these days). */
  defaultOpen?: boolean;
  disabled?: boolean;
  className?: string;
};

/**
 * The host cancels a confirmed trip (Turo's and Airbnb's host cancellation): why (shown to the renter) and an
 * optional message. The renter is emailed and the days are free again on the calendar. React Hook Form + zod with
 * shadcn Dialog, RadioGroup and Field.
 */
export function CancelTripDialog({ trip, onCancel, defaultOpen = false, disabled, className }: CancelTripDialogProps) {
  const [open, setOpen] = useState(defaultOpen);
  const form = useForm<CancelTripInput>({
    resolver: zodResolver(cancelTripSchema),
    defaultValues: { reason: undefined, message: "" },
  });
  const renter = trip.renterFirstName ?? "The renter";

  const onSubmit = form.handleSubmit(async ({ reason, message }) => {
    try {
      await onCancel({ reason, message: message.trim() === "" ? null : message.trim() });
      setOpen(false);
      form.reset();
    } catch {
      setOpen(false);
    }
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className={className} disabled={disabled}>
          Cancel trip
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Cancel this trip?</DialogTitle>
            <DialogDescription>
              {renter}&apos;s trip from {formatTripDate(trip.startDate)} to {formatTripDate(trip.endDate)} is cancelled
              and the days are free again on your calendar. {renter} gets back everything they paid and an email with
              your reason.
            </DialogDescription>
          </DialogHeader>
          <Controller
            name="reason"
            control={form.control}
            render={({ field, fieldState }) => (
              <FieldSet data-invalid={fieldState.invalid}>
                <FieldLegend variant="label">Why are you cancelling?</FieldLegend>
                <RadioGroup
                  name={field.name}
                  value={field.value ?? ""}
                  onValueChange={field.onChange}
                  aria-invalid={fieldState.invalid}
                >
                  {hostCancellationReasons.map((reason) => (
                    <Field key={reason.value} orientation="horizontal" data-invalid={fieldState.invalid}>
                      <RadioGroupItem
                        value={reason.value}
                        id={`cancel-reason-${reason.value}`}
                        aria-invalid={fieldState.invalid}
                      />
                      <FieldLabel htmlFor={`cancel-reason-${reason.value}`} className="font-normal">
                        {reason.label}
                      </FieldLabel>
                    </Field>
                  ))}
                </RadioGroup>
                <FieldError errors={[fieldState.error]} />
              </FieldSet>
            )}
          />
          <Controller
            name="message"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="cancel-message">Message to {renter} (optional)</FieldLabel>
                <Textarea
                  id="cancel-message"
                  rows={3}
                  placeholder="Sorry, I need the car on these days."
                  aria-invalid={fieldState.invalid}
                  {...field}
                />
                <FieldDescription>Up to 500 characters.</FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Keep trip
              </Button>
            </DialogClose>
            <Button type="submit" variant="destructive" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <Spinner />} Cancel trip
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
