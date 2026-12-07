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
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import type { EarlyReturn } from "../models/Booking";
import { formatLongTripDate } from "../models/tripDates";
import { declineEarlyReturnSchema, type DeclineEarlyReturnInput } from "../schemas/earlyReturnSchemas";

type DeclineEarlyReturnDialogProps = {
  renterFirstName: string | null;
  earlyReturn: EarlyReturn;
  onDecline: (message: string | null) => Promise<unknown>;
  disabled?: boolean;
  className?: string;
};

/** The host keeps the booked return day, with an optional note (React Hook Form + zod, shadcn Dialog and Field). */
export function DeclineEarlyReturnDialog({
  renterFirstName,
  earlyReturn,
  onDecline,
  disabled,
  className,
}: DeclineEarlyReturnDialogProps) {
  const [open, setOpen] = useState(false);
  const form = useForm<DeclineEarlyReturnInput>({
    resolver: zodResolver(declineEarlyReturnSchema),
    defaultValues: { message: "" },
  });
  const renter = renterFirstName ?? "The renter";

  const onSubmit = form.handleSubmit(async ({ message }) => {
    try {
      await onDecline(message.trim() === "" ? null : message.trim());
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
          Decline
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Keep the booked return day?</DialogTitle>
            <DialogDescription>
              The trip still ends on {formatLongTripDate(earlyReturn.bookedReturnDate)}. {renter} stays responsible
              for the car until then and may ask for another day.
            </DialogDescription>
          </DialogHeader>
          <Controller
            name="message"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="early-return-decline-message">Message to {renter} (optional)</FieldLabel>
                <Textarea
                  id="early-return-decline-message"
                  rows={3}
                  placeholder="Sorry, I'm away until the booked day and can't take the car back earlier."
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
                Not now
              </Button>
            </DialogClose>
            <Button type="submit" variant="destructive" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <Spinner />} Decline early return
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
