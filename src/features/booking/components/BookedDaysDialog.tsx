"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item";
import type { BookedDaysConflict } from "../models/BookedDaysConflict";
import { hostCanCancel } from "../models/hostCalendarDays";
import { formatTripDate } from "../models/tripDates";
import { BookingStatusBadge } from "./BookingStatusBadge";

type BookedDaysDialogProps = {
  conflict: BookedDaysConflict | null;
  today: string;
  onClose: () => void;
};

/**
 * "These days are booked": the host tried to block days a renter has booked. Lists the trips in the way, each with
 * a link to the trip and, before pick-up, to cancel it there (which frees the days). shadcn Dialog and Item.
 */
export function BookedDaysDialog({ conflict, today, onClose }: BookedDaysDialogProps) {
  return (
    <Dialog open={conflict !== null} onOpenChange={(open) => !open && onClose()}>
      {conflict && (
        <DialogContent>
          <DialogHeader>
            <DialogTitle>These days are booked</DialogTitle>
            <DialogDescription>
              {formatTripDate(conflict.firstDay)} to {formatTripDate(conflict.lastDay)} can&apos;t be blocked while a
              renter has the car. To free the days, cancel the trip first: the renter is told and isn&apos;t charged.
            </DialogDescription>
          </DialogHeader>
          {conflict.trips.length > 0 ? (
            <ItemGroup className="gap-2">
              {conflict.trips.map((trip) => (
                <Item key={trip.id} variant="outline" size="sm">
                  <ItemContent>
                    <ItemTitle>
                      {trip.renterFirstName ?? "Renter"} <BookingStatusBadge status={trip.status} />
                    </ItemTitle>
                    <ItemDescription>
                      {formatTripDate(trip.startDate)} to {formatTripDate(trip.endDate)}
                      {trip.status === "IN_PROGRESS" && ". The trip is under way; the days free up when it ends."}
                    </ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/host/trips/${trip.id}`}>Open trip</Link>
                    </Button>
                    {hostCanCancel(trip, today) && (
                      <Button asChild variant="destructive" size="sm">
                        <Link href={`/host/trips/${trip.id}?cancel=1`}>Cancel trip</Link>
                      </Button>
                    )}
                  </ItemActions>
                </Item>
              ))}
            </ItemGroup>
          ) : (
            <p className="text-body-sm text-muted-foreground">
              {conflict.message ?? "A trip holds some of these days."} Find it in{" "}
              <Link href="/host/trips" className="font-medium text-primary underline-offset-4 hover:underline">
                your trips
              </Link>
              .
            </p>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Close</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}
