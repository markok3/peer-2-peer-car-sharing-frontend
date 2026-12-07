"use client";

import Link from "next/link";
import { format } from "date-fns";
import { CalendarDays, ChevronLeft, ChevronRight, Zap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatPrice } from "@/lib/format";
import { useHostCalendar } from "../hooks/useHostCalendar";
import { formatTripDate } from "../models/tripDates";
import { BookedDaysDialog } from "./BookedDaysDialog";
import { PendingRequestsDialog } from "./PendingRequestsDialog";
import { CalendarMonthsSkeleton, HostCalendarSkeleton } from "./BookingSkeletons";
import { BookingStatusBadge } from "./BookingStatusBadge";
import { CarThumbnail } from "./CarThumbnail";
import { HostCalendarMonth } from "./HostCalendarMonth";
import { HostCalendarSelectionPanel } from "./HostCalendarSelectionPanel";
import { TripListEmpty, TripListError } from "./TripListStates";

/**
 * The host calendar (Airbnb's and Turo's host calendars): a car picker, one month of the car as a grid of large days
 * with the daily price and trips, requests and blocked days as bars in the status colours, and a panel for the selected
 * days (beside the month from xl, below it on smaller screens): block free days, unblock a block, or see the trip or
 * requests. Trying to block booked days opens a dialog with the trips in the way, to open or cancel them.
 */
export function HostCalendarView() {
  const view = useHostCalendar();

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

  const { calendar } = view;
  const price = calendar ? formatPrice(calendar.dailyPriceAmount, calendar.dailyPriceCurrency) : null;

  return (
    <div className="flex min-w-0 flex-col gap-6">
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

      <Select value={view.carId ?? undefined} onValueChange={view.selectCar}>
        <SelectTrigger className="h-auto! w-full py-2 sm:max-w-md" aria-label="Car">
          <SelectValue placeholder="Choose a car" />
        </SelectTrigger>
        <SelectContent>
          {view.cars.map((car) => (
            <SelectItem key={car.listingId} value={car.listingId}>
              <CarThumbnail url={car.thumbnailUrl} alt="" className="w-12" />
              <span className="flex min-w-0 flex-col text-left">
                <span className="truncate font-medium">{car.carName ?? "Car"}</span>
                <span className="text-caption text-muted-foreground tabular-nums">
                  {formatPrice(car.dailyPriceAmount, car.dailyPriceCurrency)} / day
                  {!car.bookable && " · Paused"}
                </span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <Card className="min-w-0 gap-4">
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className="text-h4" aria-live="polite">
              {format(view.month, "MMMM yyyy")}
            </CardTitle>
            <CardDescription className="flex flex-wrap items-center gap-1">
              {view.car?.bookingMode === "INSTANT" ? (
                <>
                  <Zap className="size-3.5 fill-current text-highlight" /> Booked instantly
                </>
              ) : (
                "You review each request"
              )}
              {view.car && !view.car.bookable && " · Paused: renters can't book it now"}
            </CardDescription>
            <CardAction className="flex items-center gap-1">
              <Button variant="outline" size="sm" onClick={view.goToToday} disabled={view.showsThisMonth}>
                Today
              </Button>
              <Button variant="ghost" size="icon-sm" onClick={view.previousMonth} aria-label="Previous month">
                <ChevronLeft />
              </Button>
              <Button variant="ghost" size="icon-sm" onClick={view.nextMonth} aria-label="Next month">
                <ChevronRight />
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 px-3 sm:px-6">
            {view.calendarLoading && !calendar ? (
              <CalendarMonthsSkeleton />
            ) : (
              <HostCalendarMonth
                calendar={calendar}
                price={price}
                month={view.month}
                onMonthChange={view.setMonth}
                selected={view.selected}
                onSelect={view.setSelected}
                today={view.today}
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

        <HostCalendarSelectionPanel view={view} className="xl:sticky xl:top-20" />
      </div>
    </div>
  );
}
