"use client";

import Link from "next/link";
import { CalendarRange, X } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/format";
import type { useHostCalendar } from "../hooks/useHostCalendar";
import { hostCanCancel, lastDayOf } from "../models/hostCalendarDays";
import { formatTripDate } from "../models/tripDates";
import { BlockDatesForm } from "./BlockDatesForm";
import { BookingStatusBadge } from "./BookingStatusBadge";
import { ConfirmActionButton } from "./ConfirmActionButton";

type HostCalendarSelectionPanelProps = {
  view: ReturnType<typeof useHostCalendar>;
  className?: string;
};

/**
 * The panel beside the host calendar (below it on smaller screens) for the selected days: block free days, unblock a
 * block, or see the trip or the requests. A card, not a dialog, so a range can be picked with two clicks.
 */
export function HostCalendarSelectionPanel({ view, className }: HostCalendarSelectionPanelProps) {
  const { selection, calendar } = view;
  const content = selection?.content;

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-body-lg">
          {selection
            ? selection.firstDay === selection.lastDay
              ? formatTripDate(selection.firstDay)
              : `${formatTripDate(selection.firstDay)} to ${formatTripDate(selection.lastDay)}`
            : "Select days"}
        </CardTitle>
        {selection ? (
          <CardAction>
            <Button variant="ghost" size="icon-sm" onClick={view.clearSelection} aria-label="Clear selection">
              <X />
            </Button>
          </CardAction>
        ) : (
          <CardDescription className="flex gap-2">
            <CalendarRange className="mt-0.5 size-4 shrink-0" />
            <span>Pick a day, or a first and a last day, from today on to block them. Pick a trip to see it.</span>
          </CardDescription>
        )}
      </CardHeader>
      {selection && calendar && (
        <CardContent className="flex flex-col gap-4">
          {view.errorMessage && (
            <Alert variant="error">
              <AlertDescription>{view.errorMessage}</AlertDescription>
            </Alert>
          )}
          {content?.kind === "free" && (
            <BlockDatesForm
              firstDay={selection.firstDay}
              lastDay={selection.lastDay}
              today={view.today}
              onBlock={(values) =>
                view.block(values).then((blocked) => {
                  if (blocked) {
                    toast.success(`Blocked ${formatTripDate(values.firstDay)} to ${formatTripDate(values.lastDay)}`);
                  }
                })
              }
            />
          )}
          {content?.kind === "block" && (
            <div className="flex flex-col gap-3 text-body-sm">
              <p>
                Blocked {formatTripDate(content.block.startDate)} to {formatTripDate(lastDayOf(content.block.endDate))}.
              </p>
              {content.block.note && <p className="text-muted-foreground">&ldquo;{content.block.note}&rdquo;</p>}
              <ConfirmActionButton
                variant="outline"
                label="Unblock"
                title="Unblock these days?"
                description="Renters can book or request them again."
                confirmLabel="Unblock"
                busy={view.saving}
                onConfirm={() => view.unblock(content.block.id).then(() => toast.success("Days unblocked"))}
              />
            </div>
          )}
          {content?.kind === "booking" && (
            <div className="flex flex-col gap-3 text-body-sm">
              <BookingStatusBadge status={content.booking.status} />
              <p>
                {content.booking.renterFirstName ?? "Renter"}: {formatTripDate(content.booking.startDate)} to{" "}
                {formatTripDate(content.booking.endDate)},{" "}
                {formatPrice(content.booking.totalPriceAmount, content.booking.totalPriceCurrency)}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline">
                  <Link href={`/host/trips/${content.booking.id}`}>Open trip</Link>
                </Button>
                {hostCanCancel(content.booking, view.today) && (
                  <Button asChild variant="ghost" className="text-destructive hover:text-destructive">
                    <Link href={`/host/trips/${content.booking.id}?cancel=1`}>Cancel trip</Link>
                  </Button>
                )}
              </div>
              {hostCanCancel(content.booking, view.today) && (
                <p className="text-caption text-muted-foreground">
                  Need these days? Cancel the trip to free them; the renter is told and isn&apos;t charged.
                </p>
              )}
            </div>
          )}
          {content?.kind === "request" && (
            <ul className="flex flex-col gap-3 text-body-sm">
              {content.requests.map((request, index) => (
                <li key={request.id} className="flex flex-col gap-2">
                  {index > 0 && <Separator className="mb-1" />}
                  <BookingStatusBadge status="REQUESTED" />
                  <span>
                    {request.renterFirstName ?? "Renter"}: {formatTripDate(request.startDate)} to{" "}
                    {formatTripDate(request.endDate)}
                  </span>
                  <Button asChild variant="outline" size="sm" className="w-fit">
                    <Link href={`/host/trips/${request.id}`}>Answer request</Link>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      )}
    </Card>
  );
}
