"use client";

import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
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
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { formatPrice } from "@/lib/format";
import type { Booking, EarlyReturn } from "../models/Booking";
import type { AcceptEarlyReturnRequest } from "../models/EarlyReturnRequests";
import { formatLongTripDate } from "../models/tripDates";
import { acceptEarlyReturnSchema, type AcceptEarlyReturnInput } from "../schemas/earlyReturnSchemas";
import { EarlyReturnRefundSum } from "./EarlyReturnRefundSum";

type AcceptEarlyReturnDialogProps = {
  trip: Booking;
  earlyReturn: EarlyReturn;
  onAccept: (request: AcceptEarlyReturnRequest) => Promise<unknown>;
  disabled?: boolean;
  className?: string;
};

/**
 * The host accepts an early return: the car is then due on the agreed day, and only when the renter ends the trip that
 * day are the rest of the booked days freed and the refund sent. Unused days are not refunded unless the host switches "Give
 * money back" on and sets an amount, up to the price of the unused days (the return day counts as used).
 */
export function AcceptEarlyReturnDialog({
  trip,
  earlyReturn,
  onAccept,
  disabled,
  className,
}: AcceptEarlyReturnDialogProps) {
  const [open, setOpen] = useState(false);
  const max = earlyReturn.maxRefundAmount ?? 0;
  const currency = trip.totalPriceCurrency;
  const form = useForm<AcceptEarlyReturnInput>({
    resolver: zodResolver(acceptEarlyReturnSchema(max, formatPrice(max, currency))),
    defaultValues: { giveRefund: false, refundAmount: max, message: "" },
  });
  const giveRefund = useWatch({ control: form.control, name: "giveRefund" });
  const renter = trip.renterFirstName ?? "The renter";

  const onSubmit = form.handleSubmit(async ({ giveRefund: refund, refundAmount, message }) => {
    try {
      await onAccept({
        refundAmount: refund ? (refundAmount ?? null) : null,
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
        <Button className={className} disabled={disabled}>
          Accept
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Accept the early return?</DialogTitle>
            <DialogDescription>
              {renter} brings the car back on {formatLongTripDate(earlyReturn.returnDate)} instead of{" "}
              {formatLongTripDate(earlyReturn.bookedReturnDate)}. Once they do the return inspection and end the trip
              that day, the rest of the booked days open on your calendar and any refund goes out. If the trip
              isn&apos;t ended that day, nothing changes.
            </DialogDescription>
          </DialogHeader>
          <EarlyReturnRefundSum
            returnDate={earlyReturn.returnDate}
            bookedReturnDate={earlyReturn.bookedReturnDate}
            unusedDays={earlyReturn.unusedDays}
            perDay={earlyReturn.refundPerDay}
            currency={currency}
          />
          <FieldGroup>
            {max > 0 && (
              <Controller
                name="giveRefund"
                control={form.control}
                render={({ field }) => (
                  <Field orientation="horizontal">
                    <FieldContent>
                      <FieldLabel htmlFor="early-return-refund-switch">Give money back for the unused days</FieldLabel>
                      <FieldDescription>Optional. Without a refund you keep your full earnings.</FieldDescription>
                    </FieldContent>
                    <Switch
                      id="early-return-refund-switch"
                      name={field.name}
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      onBlur={field.onBlur}
                    />
                  </Field>
                )}
              />
            )}
            {giveRefund && max > 0 && (
              <Controller
                name="refundAmount"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="early-return-refund">Amount to give back</FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        id="early-return-refund"
                        inputMode="decimal"
                        autoComplete="off"
                        aria-invalid={fieldState.invalid}
                        name={field.name}
                        ref={field.ref}
                        onBlur={field.onBlur}
                        defaultValue={field.value ?? ""}
                        onChange={(event) => {
                          const text = event.target.value.replace(",", ".").trim();
                          const amount = Number(text);
                          field.onChange(text === "" || Number.isNaN(amount) ? undefined : amount);
                        }}
                      />
                      <InputGroupAddon align="inline-end">
                        <InputGroupText>{currency}</InputGroupText>
                      </InputGroupAddon>
                    </InputGroup>
                    <FieldDescription>
                      At most {formatPrice(max, currency)}. It goes back to {renter}&apos;s card when the trip ends on{" "}
                      {formatLongTripDate(earlyReturn.returnDate)} and comes off your earnings for this trip.
                    </FieldDescription>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            )}
            <Controller
              name="message"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="early-return-accept-message">Message to {renter} (optional)</FieldLabel>
                  <Textarea
                    id="early-return-accept-message"
                    rows={3}
                    placeholder="No problem. Leave the keys in the lockbox."
                    aria-invalid={fieldState.invalid}
                    {...field}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </FieldGroup>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Not now
              </Button>
            </DialogClose>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <Spinner />} Accept early return
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
