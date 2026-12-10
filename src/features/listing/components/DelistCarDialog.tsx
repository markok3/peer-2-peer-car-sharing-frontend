"use client";

import type { ReactNode } from "react";
import { CircleAlert, EyeOff } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { useDelistCar } from "../hooks/useDelistCar";

/**
 * My cars → "Delist" (car removal v1): takes the car off the platform after saying what happens to its trips. A car
 * out on a trip can't be delisted; the backend's answer shows here. `warning` is a slot for the page: the booking
 * feature's count of the trips that would be cancelled (shown only while the dialog is open).
 */
export function DelistCarDialog({ listingId, carName, warning }: { listingId: string; carName: string; warning?: ReactNode }) {
  const { open, setOpen, delisting, error, confirm } = useDelistCar(listingId);
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" className="text-destructive">
          <EyeOff />
          Delist
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delist {carName}?</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-2">
              <p>Renters can no longer find or book it. You can list it again any time.</p>
              <p>
                Its upcoming confirmed trips are cancelled and the renters get everything back. These count as
                cancellations by you. Open requests expire on their own. To take a short break instead, pause the car.
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        {warning}
        {error && (
          <Alert variant="error">
            <CircleAlert />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={delisting}>Keep it listed</AlertDialogCancel>
          <Button variant="destructive" disabled={delisting} onClick={confirm}>
            {delisting && <Spinner />}
            Delist car
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
