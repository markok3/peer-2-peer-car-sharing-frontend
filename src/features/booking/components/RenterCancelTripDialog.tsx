"use client";

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { CancellationRefundNote } from "@/features/payments";
import type { Booking } from "../models/Booking";
import { formatTripDate } from "../models/tripDates";

type RenterCancelTripDialogProps = {
  trip: Booking;
  onCancel: () => Promise<unknown>;
  disabled?: boolean;
  className?: string;
};

/**
 * The renter cancels a confirmed trip before its pick-up day (Turo's and Airbnb's "Cancel trip"): the dialog says
 * first what they get back by the refund policy, then the host is told and the days are free again.
 */
export function RenterCancelTripDialog({ trip, onCancel, disabled, className }: RenterCancelTripDialogProps) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await onCancel();
    } catch {
      // Shown from the store.
    } finally {
      setBusy(false);
      setOpen(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={(next) => !busy && setOpen(next)}>
      <AlertDialogTrigger asChild>
        <Button variant="outline" className={className} disabled={disabled}>
          Cancel trip
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel this trip?</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="flex flex-col gap-2">
              <p>
                Your trip from {formatTripDate(trip.startDate)} to {formatTripDate(trip.endDate)} is cancelled and the
                host is told.
              </p>
              <CancellationRefundNote bookingId={trip.id} active={open} />
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>Keep trip</AlertDialogCancel>
          <Button variant="destructive" disabled={busy} onClick={confirm}>
            {busy && <Spinner />} Cancel trip
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
