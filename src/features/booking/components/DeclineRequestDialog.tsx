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
import { declineRequestSchema, type DeclineRequestInput } from "../schemas/declineRequestSchema";

type DeclineRequestDialogProps = {
  renterFirstName: string | null;
  onDecline: (message: string | null) => Promise<unknown>;
  disabled?: boolean;
  className?: string;
};

/** "Decline" with an optional message to the renter (React Hook Form + zod, shadcn Dialog and Field). */
export function DeclineRequestDialog({ renterFirstName, onDecline, disabled, className }: DeclineRequestDialogProps) {
  const [open, setOpen] = useState(false);
  const form = useForm<DeclineRequestInput>({
    resolver: zodResolver(declineRequestSchema),
    defaultValues: { message: "" },
  });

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
            <DialogTitle>Decline this request?</DialogTitle>
            <DialogDescription>
              {renterFirstName ?? "The renter"} won&apos;t be charged and can look for another car.
            </DialogDescription>
          </DialogHeader>
          <Controller
            name="message"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="decline-message">Message to the renter (optional)</FieldLabel>
                <Textarea
                  id="decline-message"
                  rows={4}
                  placeholder="Sorry, the car isn't free then."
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
                Keep request
              </Button>
            </DialogClose>
            <Button type="submit" variant="destructive" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <Spinner />} Decline request
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
