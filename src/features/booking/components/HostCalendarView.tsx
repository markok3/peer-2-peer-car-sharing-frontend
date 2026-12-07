"use client";

import Link from "next/link";
import { CalendarDays, Car, Zap } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Calendar, CalendarDayButton } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useIsMobile } from "@/hooks/use-mobile";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useHostCalendar } from "../hooks/useHostCalendar";
import {
  calendarModifierClassNames,
  calendarModifiers,
  hostCanCancel,
  isoDay,
  isPastFreeOrBlocked,
  lastDayOf,
} from "../models/hostCalendarDays";
import { formatTripDate } from "../models/tripDates";
import { BlockDatesForm } from "./BlockDatesForm";
import { BookedDaysDialog } from "./BookedDaysDialog";
import { PendingRequestsDialog } from "./PendingRequestsDialog";
import { CalendarMonthsSkeleton, HostCalendarSkeleton } from "./BookingSkeletons";
import { BookingStatusBadge } from "./BookingStatusBadge";
import { CarThumbnail } from "./CarThumbnail";
import { ConfirmActionButton } from "./ConfirmActionButton";
import { TripListEmpty, TripListError } from "./TripListStates";

/**
 * The host calendar (Airbnb's and Turo's host calendar): the host's cars, two months of one car with trips,
 * requests and blocked days in the status colours and the daily price under each day, and a panel for the selected
 * days: block free days, unblock a block, or see the trip or requests. Trying to block booked days opens a dialog with
 * the trips in the way, to open or cancel them.
 */
export function HostCalendarView() {
  const view = useHostCalendar();
  const isMobile = useIsMobile();

  if (view.carsFailed && !view.cars) {
    return <TripListError message={view.errorMessage} onRetry={view.retryCars} />;
  }
  if (view.carsLoading && !view.cars) {
    return <HostCalendarSkeleton />;
  }
  if (!view.cars || view.cars.length === 0) {
    return (
      <TripListEmpty
        icon={<CalendarDays />}
        title="No cars on your calendar yet"
        description="Once a car is listed, its calendar shows up here."
        action={
          <Button asChild>
            <Link href="/host/vehicles">My cars</Link>
          </Button>
        }
      />
    );
  }

  const { calendar, selection } = view;
  const price = calendar ? formatPrice(calendar.dailyPriceAmount, calendar.dailyPriceCurrency) : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[17rem_1fr]">
      <BookedDaysDialog conflict={view.bookedConflict} today={view.today} onClose={view.closeBookedConflict} />
      <PendingRequestsDialog
        conflict={view.requestsConflict}
        onClose={view.closeRequestsConflict}
        onConfirm={() => {
          const values = view.requestsConflict?.values;
          return view.confirmBlockOverRequests().then((blocked) => {
            if (blocked && values) {
              toast.success(
                `Blocked ${formatTripDate(values.firstDay)} to ${formatTripDate(values.lastDay)}; the requests were declined`,
              );
            }
          });
        }}
      />
      {/* Cars: a list from lg, a select on smaller screens. */}
      <ScrollArea className="hidden max-h-[70vh] lg:block">
        <ul className="flex flex-col gap-2 pr-3">
          {view.cars.map((car) => (
            <li key={car.listingId}>
              <button
                type="button"
                onClick={() => view.selectCar(car.listingId)}
                className="w-full rounded-xl text-left focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <Card className={cn("flex-row items-center gap-3 p-3", car.listingId === view.carId && "ring-2 ring-primary")}>
                  <CarThumbnail url={car.thumbnailUrl} alt={car.carName ?? "Car"} className="w-16" />
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-body-sm font-medium">{car.carName ?? "Car"}</span>
                    <span className="text-caption text-muted-foreground tabular-nums">
                      {formatPrice(car.dailyPriceAmount, car.dailyPriceCurrency)} / day
                      {!car.bookable && " · Paused"}
                    </span>
                  </div>
                </Card>
              </button>
            </li>
          ))}
        </ul>
      </ScrollArea>
      <div className="lg:hidden">
        <Select value={view.carId ?? undefined} onValueChange={view.selectCar}>
          <SelectTrigger className="w-full" aria-label="Car">
            <SelectValue placeholder="Choose a car" />
          </SelectTrigger>
          <SelectContent>
            {view.cars.map((car) => (
              <SelectItem key={car.listingId} value={car.listingId}>
                {car.carName ?? "Car"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <Card className="min-w-0 flex-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Car className="size-5 text-muted-foreground" /> {view.car?.carName ?? "Car"}
            </CardTitle>
            <CardDescription className="flex items-center gap-1">
              {view.car?.bookingMode === "INSTANT" ? (
                <>
                  <Zap className="size-3.5 fill-current text-highlight" /> Booked instantly
                </>
              ) : (
                "You review each request"
              )}
              {view.car && !view.car.bookable && " · Paused: renters can't book it now"}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {view.calendarLoading && !calendar ? (
              <CalendarMonthsSkeleton />
            ) : (
              <Calendar
                mode="range"
                numberOfMonths={isMobile ? 1 : 2}
                month={view.month}
                onMonthChange={view.setMonth}
                selected={view.selected}
                onSelect={view.setSelected}
                disabled={(day) => calendar !== null && isPastFreeOrBlocked(calendar, isoDay(day), view.today)}
                modifiers={calendarModifiers(calendar)}
                modifiersClassNames={calendarModifierClassNames}
                className="w-full p-0 [--cell-size:--spacing(11)]"
                components={{
                  DayButton: ({ children, ...props }) => (
                    <CalendarDayButton {...props}>
                      {children}
                      {price && !props.modifiers.outside && <span className="tabular-nums">{price}</span>}
                    </CalendarDayButton>
                  ),
                }}
              />
            )}
            <div className="flex flex-wrap gap-2">
              <BookingStatusBadge status="REQUESTED" />
              <BookingStatusBadge status="CONFIRMED" />
              <BookingStatusBadge status="IN_PROGRESS" />
              <BookingStatusBadge status="COMPLETED" />
              <span className="inline-flex items-center rounded-full bg-neutral-soft px-2 py-0.5 text-xs font-medium text-neutral-soft-foreground line-through">
                Blocked
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="xl:w-80">
          <CardHeader>
            <CardTitle>
              {selection
                ? selection.firstDay === selection.lastDay
                  ? formatTripDate(selection.firstDay)
                  : `${formatTripDate(selection.firstDay)} to ${formatTripDate(selection.lastDay)}`
                : "Select days"}
            </CardTitle>
            {!selection && (
              <CardDescription>
                Pick one day or a range from today on to block it, or a trip&apos;s day to see it.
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
              {selection.content?.kind === "free" && (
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
              {selection.content?.kind === "block" && (
                <div className="flex flex-col gap-3 text-body-sm">
                  <p>
                    Blocked {formatTripDate(selection.content.block.startDate)} to{" "}
                    {formatTripDate(lastDayOf(selection.content.block.endDate))}.
                  </p>
                  {selection.content.block.note && (
                    <p className="text-muted-foreground">&ldquo;{selection.content.block.note}&rdquo;</p>
                  )}
                  <ConfirmActionButton
                    variant="outline"
                    label="Unblock"
                    title="Unblock these days?"
                    description="Renters can book or request them again."
                    confirmLabel="Unblock"
                    busy={view.saving}
                    onConfirm={() => {
                      const block = selection.content?.kind === "block" ? selection.content.block : null;
                      return block
                        ? view.unblock(block.id).then(() => toast.success("Days unblocked"))
                        : Promise.resolve();
                    }}
                  />
                </div>
              )}
              {selection.content?.kind === "booking" && (
                <div className="flex flex-col gap-3 text-body-sm">
                  <BookingStatusBadge status={selection.content.booking.status} />
                  <p>
                    {selection.content.booking.renterFirstName ?? "Renter"}:{" "}
                    {formatTripDate(selection.content.booking.startDate)} to{" "}
                    {formatTripDate(selection.content.booking.endDate)},{" "}
                    {formatPrice(selection.content.booking.totalPriceAmount, selection.content.booking.totalPriceCurrency)}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button asChild variant="outline">
                      <Link href={`/host/trips/${selection.content.booking.id}`}>Open trip</Link>
                    </Button>
                    {hostCanCancel(selection.content.booking, view.today) && (
                      <Button asChild variant="ghost" className="text-destructive hover:text-destructive">
                        <Link href={`/host/trips/${selection.content.booking.id}?cancel=1`}>Cancel trip</Link>
                      </Button>
                    )}
                  </div>
                  {hostCanCancel(selection.content.booking, view.today) && (
                    <p className="text-caption text-muted-foreground">
                      Need these days? Cancel the trip to free them; the renter is told and isn&apos;t charged.
                    </p>
                  )}
                </div>
              )}
              {selection.content?.kind === "request" && (
                <ul className="flex flex-col gap-3 text-body-sm">
                  {selection.content.requests.map((request) => (
                    <li key={request.id} className="flex flex-col gap-2">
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
              <Button variant="ghost" onClick={view.clearSelection}>
                Clear selection
              </Button>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}
