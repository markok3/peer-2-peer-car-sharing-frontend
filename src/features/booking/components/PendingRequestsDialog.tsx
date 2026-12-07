"use client";

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item";
import { Spinner } from "@/components/ui/spinner";
import type { RequestsConflict } from "../models/BookedDaysConflict";
import { formatTripDate } from "../models/tripDates";

type PendingRequestsDialogProps = {
  conflict: RequestsConflict | null;
  onConfirm: () => Promise<unknown>;
  onClose: () => void;
};

const requestsLabel = (count: number) => (count === 1 ? "1 request" : `${count} requests`);

/**
 * Asks before blocking days that open requests ask for: blocking declines them (the renters are told they weren't
 * charged). shadcn AlertDialog and Item.
 */
export function PendingRequestsDialog({ conflict, onConfirm, onClose }: PendingRequestsDialogProps) {
  const [busy, setBusy] = useState(false);
  const count = conflict?.requests.length ?? 0;
  return (
    <AlertDialog open={conflict !== null} onOpenChange={(open) => !open && !busy && onClose()}>
      {conflict && (
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Decline {requestsLabel(count)} for these days?</AlertDialogTitle>
            <AlertDialogDescription>
              {count === 1 ? "A renter has asked" : "Renters have asked"} for some of the days from{" "}
              {formatTripDate(conflict.values.firstDay)} to {formatTripDate(conflict.values.lastDay)}. Blocking them
              declines {count === 1 ? "this request" : "these requests"}; each renter gets an email and isn&apos;t
              charged.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <ItemGroup className="gap-2">
            {conflict.requests.map((request) => (
              <Item key={request.id} variant="outline" size="sm">
                <ItemContent>
                  <ItemTitle>{request.renterFirstName ?? "Renter"}</ItemTitle>
                  <ItemDescription>
                    {formatTripDate(request.startDate)} to {formatTripDate(request.endDate)}
                  </ItemDescription>
                </ItemContent>
              </Item>
            ))}
          </ItemGroup>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Keep the requests</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              onClick={(event) => {
                event.preventDefault();
                setBusy(true);
                onConfirm()
                  .catch(() => onClose())
                  .finally(() => setBusy(false));
              }}
            >
              {busy && <Spinner />} Block and decline
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      )}
    </AlertDialog>
  );
}
