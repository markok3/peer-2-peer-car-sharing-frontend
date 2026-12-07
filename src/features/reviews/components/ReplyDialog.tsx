"use client";

import { Controller } from "react-hook-form";
import { MessageSquareReply } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { useReplyForm } from "../hooks/useReplyForm";

type ReplyDialogProps = {
  bookingId: string;
  renterName: string;
  className?: string;
};

/** "Reply": the host's one public reply under the renter's review (React Hook Form + zod, shadcn Dialog). */
export function ReplyDialog({ bookingId, renterName, className }: ReplyDialogProps) {
  const { form, onSubmit, errorMessage, open, setOpen } = useReplyForm(bookingId);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className={className}>
          <MessageSquareReply /> Reply
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Reply to {renterName}</DialogTitle>
            <DialogDescription>
              Your reply shows under the review on your car&apos;s page. You can reply once and can&apos;t change it
              afterwards.
            </DialogDescription>
          </DialogHeader>
          <Controller
            name="text"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`reply-${bookingId}`}>Your reply</FieldLabel>
                <Textarea
                  id={`reply-${bookingId}`}
                  rows={4}
                  placeholder="Thanks for taking such good care of the car!"
                  aria-invalid={fieldState.invalid}
                  {...field}
                />
                <FieldDescription>Up to 1,000 characters.</FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          {errorMessage && (
            <Alert variant="error">
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <Spinner />} Post reply
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
