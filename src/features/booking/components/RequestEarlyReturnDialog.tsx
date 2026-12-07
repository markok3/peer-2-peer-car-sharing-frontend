"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import { CalendarClock } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import type { Booking } from "../models/Booking";
import type { RequestEarlyReturnRequest } from "../models/EarlyReturnRequests";
import { pricePerChargedDay, unusedDays } from "../models/earlyReturn";
import { formatLongTripDate } from "../models/tripDates";
import { requestEarlyReturnSchema, type RequestEarlyReturnInput } from "../schemas/earlyReturnSchemas";
import { EarlyReturnRefundSum } from "./EarlyReturnRefundSum";

type RequestEarlyReturnDialogProps = {
  trip: Booking;
  /** The first and last day the renter may pick (yyyy-MM-dd). */
  first: string;
  last: string;
  onRequest: (request: RequestEarlyReturnRequest) => Promise<unknown>;
  disabled?: boolean;
  className?: string;
};

/**
 * The renter asks to bring the car back early (Turo's "change trip"): picks the new return day, sees how many days
 * they give back and that those are refunded only if the host chooses to, and writes an optional note. React Hook
 * Form + zod with shadcn Dialog, Calendar and Field.
 */
export function RequestEarlyReturnDialog({
  trip,
  first,
  last,
  onRequest,
  disabled,
  className,
}: RequestEarlyReturnDialogProps) {
  const [open, setOpen] = useState(false);
  const form = useForm<RequestEarlyReturnInput>({
    resolver: zodResolver(requestEarlyReturnSchema(first, last)),
    defaultValues: { returnDate: "", message: "" },
  });
  const returnDate = useWatch({ control: form.control, name: "returnDate" });
  const host = trip.hostFirstName ?? "The host";

  const onSubmit = form.handleSubmit(async ({ returnDate: day, message }) => {
    try {
      await onRequest({
        returnDate: day,
        message: message.trim() === "" ? null : message.trim(),
      });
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
          <CalendarClock /> Return early
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Return the car early?</DialogTitle>
            <DialogDescription>
              Your trip ends on {formatLongTripDate(trip.endDate)}. Pick the day you&apos;ll bring the car back and{" "}
              {host} will accept or decline.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Controller
              name="returnDate"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>New return day</FieldLabel>
                  <div className="flex justify-center">
                    <Calendar
                      mode="single"
                      required={false}
                      defaultMonth={parseISO(first)}
                      selected={field.value ? parseISO(field.value) : undefined}
                      onSelect={(day) => field.onChange(day ? format(day, "yyyy-MM-dd") : "")}
                      disabled={(day) => {
                        const iso = format(day, "yyyy-MM-dd");
                        return iso < first || iso > last;
                      }}
                      className="rounded-lg border"
                      aria-invalid={fieldState.invalid}
                    />
                  </div>
                  {returnDate && (
                    <EarlyReturnRefundSum
                      returnDate={returnDate}
                      bookedReturnDate={trip.endDate}
                      unusedDays={unusedDays(returnDate, trip.endDate)}
                      perDay={pricePerChargedDay(trip)}
                      currency={trip.totalPriceCurrency}
                    />
                  )}
                  <FieldDescription>
                    Unused days are only refunded if {host} chooses to, and only once you end the trip on the new day.
                    You can pick today.
                  </FieldDescription>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name="message"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="early-return-message">Message to {host} (optional)</FieldLabel>
                  <Textarea
                    id="early-return-message"
                    rows={3}
                    placeholder="My plans changed. I can bring the car back in the morning."
                    aria-invalid={fieldState.invalid}
                    {...field}
                  />
                  <FieldDescription>
                    Until {host} accepts, the trip ends on {formatLongTripDate(trip.endDate)} and you&apos;re
                    responsible for the car.
                  </FieldDescription>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </FieldGroup>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Keep my dates
              </Button>
            </DialogClose>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <Spinner />} Send request
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
