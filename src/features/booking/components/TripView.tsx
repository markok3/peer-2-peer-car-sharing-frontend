"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Camera, Gauge, KeyRound, MapPin, Plane, Truck } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { PersonAvatar } from "@/components/avatar/PersonAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { TripInspectionsCard, useTripInspections } from "@/features/inspections";
import { MessageCounterpartButton } from "@/features/messaging";
import { RenterReviewsCard, TripReviewCard } from "@/features/reviews";
import { formatFee, formatMoney, formatPrice } from "@/lib/format";
import { useTrip } from "../hooks/useTrip";
import { daysBetween } from "../models/earlyReturn";
import { formatLongTripDate, formatTripDate } from "../models/tripDates";
import { BookingStatusBadge } from "./BookingStatusBadge";
import { TripViewSkeleton } from "./BookingSkeletons";
import { CancelTripDialog } from "./CancelTripDialog";
import { RenterCancelTripDialog } from "./RenterCancelTripDialog";
import { CarThumbnail } from "./CarThumbnail";
import { ConfirmActionButton } from "./ConfirmActionButton";
import { EarlyReturnCard } from "./EarlyReturnCard";
import { RequestActions } from "./RequestActions";
import { TripDeliverySpot } from "./TripDeliverySpot";
import { TripPickupSpot } from "./TripPickupSpot";
import { TripStatusAlert } from "./TripStatusAlert";

type TripViewProps = {
  bookingId: string;
  /** The renter's page (/trips/[id]) or the host's (/host/trips/[id]). */
  side: "renter" | "host";
  /** Host: open the cancel dialog right away (from the calendar, to free these days). */
  openCancel?: boolean;
  /** Slot next to "Message": the page puts the support feature's "Get help" for this trip here. */
  getHelp?: ReactNode;
  /** Slot under the trip's details: the page puts the claims feature's damage claim card here. */
  damageClaim?: ReactNode;
  /**
   * Slot above the trip's actions: the page puts the payments feature's security deposit here (security deposit v1),
   * which the renter holds before starting the trip.
   */
  securityDeposit?: ReactNode;
  /**
   * Slot under the trip's details: the page puts the payments feature's extra kilometres charge here (extra mileage
   * v1), which the renter pays or disputes after the trip.
   */
  mileageCharge?: ReactNode;
};

const daysLabel = (count: number) => (count === 1 ? "1 day" : `${count} days`);

/**
 * One trip: car, dates, price and status, its check-in and check-out photos, and what this side can do now. The renter
 * checks in (photos, dashboard, damage) to start the trip and checks out to end it; the host answers a request or
 * cancels a confirmed trip before pick-up, and so may the renter (seeing first what they get back). Once the trip has
 * ended both review each other (`TripReviewCard`); the host also sees what other hosts said about the renter. During the
 * trip the renter may ask to return early and the host answers (`EarlyReturnCard`). On phones
 * the action sits in a bar at the bottom of the screen.
 */
export function TripView({
  bookingId,
  side,
  openCancel = false,
  getHelp,
  damageClaim,
  securityDeposit,
  mileageCharge,
}: TripViewProps) {
  const view = useTrip(bookingId);
  const { trip } = view;
  const inspections = useTripInspections(bookingId, trip?.status);
  const backHref = side === "renter" ? "/trips" : "/host/trips";

  if (!trip) {
    return view.errorMessage ? (
      <Alert variant="error">
        <AlertDescription className="flex flex-col items-start gap-2">
          <span>{view.errorMessage}</span>
          <Button variant="outline" size="sm" onClick={view.retry}>
            Try again
          </Button>
        </AlertDescription>
      </Alert>
    ) : (
      <TripViewSkeleton />
    );
  }

  const name = trip.carName ?? "Your car";
  const returnedEarly = trip.earlyReturn?.status === "RETURNED";
  const bookedDays =
    returnedEarly && trip.earlyReturn ? daysBetween(trip.startDate, trip.earlyReturn.bookedReturnDate) : trip.days;
  const earlyRefund = returnedEarly ? (trip.earlyReturn?.refundAmount ?? 0) : 0;
  const renterCancels = side === "renter" && view.cancel.allowed;
  const renterActions = side === "renter" && (view.start.shown || view.end.shown || renterCancels);
  const hostAnswers = side === "host" && trip.status === "REQUESTED";
  const hostCancels = side === "host" && view.cancel.allowed;
  const hostActions = hostAnswers || hostCancels;

  const actions = (
    <>
      {side === "renter" && view.start.shown && !inspections.checkInDone && (
        <div className="flex flex-col gap-1">
          <InspectionLink
            href={`/trips/${bookingId}/check-in`}
            label={inspections.checkIn ? "Continue check-in" : "Check in and start trip"}
            disabled={!view.start.allowed}
          />
          <p className="text-caption text-muted-foreground">
            {view.start.allowed
              ? "Photograph the car, the dashboard and any damage, then start the trip."
              : `You can check in on ${formatTripDate(trip.startDate)}.`}
          </p>
        </div>
      )}
      {side === "renter" && view.start.shown && inspections.checkInDone && (
        <div className="flex flex-col gap-1">
          <ConfirmActionButton
            label={
              <>
                <KeyRound /> Start trip
              </>
            }
            title="Have you picked up the car?"
            description="Start the trip once you have the car and the keys. The host is told that the trip has started."
            confirmLabel="Start trip"
            disabled={!view.start.allowed}
            busy={view.saving}
            className="h-12 w-full sm:w-auto"
            onConfirm={() => view.start.run().then(() => toast.success("Trip started. Enjoy the drive!"))}
          />
          {!view.start.allowed && (
            <p className="text-caption text-muted-foreground">You can start on {formatTripDate(trip.startDate)}.</p>
          )}
        </div>
      )}
      {side === "renter" && view.end.shown && !inspections.checkOutDone && (
        <div className="flex flex-col gap-1">
          <InspectionLink
            href={`/trips/${bookingId}/check-out`}
            label={inspections.checkOut ? "Continue check-out" : "Check out and end trip"}
            disabled={!view.end.allowed}
          />
          <p className="text-caption text-muted-foreground">
            {view.end.allowed
              ? "Photograph the car again, the dashboard and any damage, then end the trip."
              : `You can check out on ${formatTripDate(view.end.from ?? trip.endDate)}.`}
          </p>
        </div>
      )}
      {side === "renter" && view.end.shown && inspections.checkOutDone && (
        <div className="flex flex-col gap-1">
          <ConfirmActionButton
            label="End trip"
            title="Have you returned the car and the keys?"
            description="End the trip once the car is back at the pick-up address. The host is told that the trip has ended."
            confirmLabel="End trip"
            disabled={!view.end.allowed}
            busy={view.saving}
            className="h-12 w-full sm:w-auto"
            onConfirm={() => view.end.run().then(() => toast.success("Trip ended. Thanks for driving with us."))}
          />
          {!view.end.allowed && (
            <p className="text-caption text-muted-foreground">
              You can end the trip on {formatTripDate(view.end.from ?? trip.endDate)}.
            </p>
          )}
        </div>
      )}
      {renterCancels && (
        <RenterCancelTripDialog
          trip={trip}
          disabled={view.saving}
          className="h-12 w-full sm:h-9 sm:w-auto"
          onCancel={() =>
            view.cancel
              .run({ reason: null, message: null })
              .then(() => toast.success("Trip cancelled. Any refund goes back to the card you paid with."))
          }
        />
      )}
      {hostAnswers && (
        <RequestActions
          request={trip}
          overlappingCount={view.overlappingCount}
          saving={view.saving}
          className="grid grid-cols-2 gap-2 sm:flex"
          onAccept={() => view.accept().then(() => toast.success("Request accepted. The trip is confirmed."))}
          onDecline={(message) => view.decline(message).then(() => toast.success("Request declined."))}
        />
      )}
      {hostCancels && (
        <CancelTripDialog
          trip={trip}
          defaultOpen={openCancel}
          disabled={view.saving}
          className="h-12 w-full sm:h-9 sm:w-auto"
          onCancel={(request) =>
            view.cancel.run(request).then(() => toast.success("Trip cancelled. The days are free on your calendar."))
          }
        />
      )}
    </>
  );

  return (
    <div className="flex flex-col gap-6 pb-24 sm:pb-0">
      <Button asChild variant="ghost" size="sm" className="w-fit">
        <Link href={backHref}>
          <ArrowLeft /> All trips
        </Link>
      </Button>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <CarThumbnail url={trip.thumbnailUrl} alt={name} className="w-full sm:w-40" />
        <div className="flex flex-col gap-2">
          <BookingStatusBadge status={trip.status} />
          <h1 className="text-h2">{name}</h1>
          <p className="text-body text-muted-foreground">
            {formatTripDate(trip.startDate)} to {formatTripDate(trip.endDate)}
            {trip.city ? ` · ${trip.city}` : ""}
          </p>
          <div className="flex flex-wrap gap-2">
            <MessageCounterpartButton
              side={side}
              counterpartId={side === "renter" ? trip.hostId : trip.renterId}
              className="w-fit"
            />
            {getHelp}
          </div>
        </div>
      </div>

      <TripStatusAlert trip={trip} side={side} />

      {view.errorMessage && (
        <Alert variant="error">
          <AlertDescription>{view.errorMessage}</AlertDescription>
        </Alert>
      )}

      {trip.securityDepositAmount !== null && securityDeposit}

      {(renterActions || hostActions) && <div className="hidden sm:block">{actions}</div>}

      <EarlyReturnCard trip={trip} side={side} actions={view.earlyReturn} saving={view.saving} />

      <Card>
        <CardHeader>
          <CardTitle>Trip details</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 text-body-sm">
          <div className="flex gap-3">
            <CalendarDays className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div>
              <p className="font-medium">
                {formatLongTripDate(trip.startDate)} to {formatLongTripDate(trip.endDate)}
              </p>
              <p className="text-muted-foreground">
                {returnedEarly ? `${daysLabel(trip.days + 1)} used, returned early` : daysLabel(trip.days)}
              </p>
            </div>
          </div>
          {trip.delivery && (
            <div className="flex gap-3">
              {trip.delivery.type === "AIRPORT" ? (
                <Plane className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              ) : (
                <Truck className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <TripDeliverySpot delivery={trip.delivery} side={side} />
              </div>
            </div>
          )}
          {!trip.delivery && (
            <div className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <div>
                  <p className="font-medium">Pick-up and return</p>
                  <p className="text-muted-foreground">
                    {trip.pickupAddress
                      ? `${trip.pickupAddress}${trip.city ? `, ${trip.city}` : ""}`
                      : trip.pickupSpot
                        ? `${trip.city ?? "The host's city"}, at the pin below.`
                        : `${trip.city ?? "The host's city"}. The address shows once the trip is confirmed.`}
                  </p>
                </div>
                {trip.pickupSpot && (
                  <TripPickupSpot
                    spot={trip.pickupSpot}
                    label={`Pick-up spot${trip.pickupAddress ? `: ${trip.pickupAddress}` : ""}`}
                  />
                )}
              </div>
            </div>
          )}
          <div className="flex gap-3">
            <Gauge className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div>
              <p className="font-medium">
                {trip.mileage
                  ? `${trip.mileage.includedKm.toLocaleString("en-GB")} km included (${trip.mileage.dailyLimitKm.toLocaleString("en-GB")} km a day)`
                  : "Unlimited kilometres"}
              </p>
              <p className="text-muted-foreground">
                {trip.mileage?.drivenKm != null
                  ? `${trip.mileage.drivenKm.toLocaleString("en-GB")} km driven (odometer ${trip.mileage.pickUpOdometerKm?.toLocaleString("en-GB")} to ${trip.mileage.returnOdometerKm?.toLocaleString("en-GB")} km)${
                      trip.mileage.extraKm ? `, ${trip.mileage.extraKm.toLocaleString("en-GB")} km over` : ", within the allowance"
                    }.`
                  : trip.mileage
                    ? `Then ${formatMoney(trip.mileage.extraKmFeeAmount, trip.totalPriceCurrency)} per extra km, from the odometer photos at check-in and check-out.`
                    : "No charge per kilometre on this trip."}
              </p>
            </div>
          </div>
          {side === "host" && <TripPerson role="Renter" name={trip.renterFirstName ?? "Renter"} photoUrl={null} />}
          {side === "renter" && trip.hostFirstName && (
            <TripPerson role="Host" name={trip.hostFirstName} photoUrl={trip.hostPhotoUrl} />
          )}
          <Separator />
          {trip.dailyPriceAmount !== null && (
            <div className="flex justify-between gap-4 tabular-nums">
              <span className="text-muted-foreground">
                {formatPrice(trip.dailyPriceAmount, trip.totalPriceCurrency)} × {daysLabel(bookedDays)}
                {returnedEarly && " booked"}
              </span>
              <span>{formatPrice(trip.tripPriceAmount ?? trip.totalPriceAmount, trip.totalPriceCurrency)}</span>
            </div>
          )}
          {trip.delivery && (
            <div className="flex justify-between gap-4 tabular-nums">
              <span className="text-muted-foreground">
                {trip.delivery.type === "AIRPORT" ? "Airport delivery" : "Delivery"}
              </span>
              <span>
                {trip.delivery.feeAmount > 0 ? formatFee(trip.delivery.feeAmount, trip.totalPriceCurrency) : "Free"}
              </span>
            </div>
          )}
          {earlyRefund > 0 && (
            <div className="flex justify-between gap-4 tabular-nums">
              <span className="text-muted-foreground">Given back for the unused days</span>
              <span>−{formatPrice(earlyRefund, trip.totalPriceCurrency)}</span>
            </div>
          )}
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-semibold">{side === "host" ? "You earn" : "Total"}</span>
            <span className="text-price tabular-nums">
              {formatPrice(trip.totalPriceAmount - earlyRefund, trip.totalPriceCurrency)}
            </span>
          </div>
          {trip.securityDepositAmount !== null && (
            <div className="flex justify-between gap-4 text-muted-foreground tabular-nums">
              <span>Security deposit, held on the card, not charged</span>
              <span>{formatPrice(trip.securityDepositAmount, trip.totalPriceCurrency)}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {trip.mileage?.extraKm ? mileageCharge : null}

      {damageClaim}

      <TripReviewCard bookingId={bookingId} side={side} tripStatus={trip.status} tripEndDate={trip.endDate} />

      {side === "host" && (
        <RenterReviewsCard bookingId={bookingId} renterName={trip.renterFirstName ?? "this renter"} />
      )}

      <TripInspectionsCard checkIn={inspections.checkIn} checkOut={inspections.checkOut} side={side} />

      {(renterActions || hostActions) && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 p-4 backdrop-blur sm:hidden">
          {actions}
        </div>
      )}
    </div>
  );
}

/** The renter's way into the check-in or check-out (a link styled as the main button). */
function InspectionLink({ href, label, disabled }: { href: string; label: string; disabled: boolean }) {
  if (disabled) {
    return (
      <Button className="h-12 w-full sm:w-auto" disabled>
        <Camera /> {label}
      </Button>
    );
  }
  return (
    <Button asChild className="h-12 w-full sm:w-auto">
      <Link href={href}>
        <Camera /> {label}
      </Link>
    </Button>
  );
}

/** The other side of the trip, with their profile photo or initials. */
function TripPerson({ role, name, photoUrl }: { role: string; name: string; photoUrl: string | null }) {
  return (
    <div className="flex items-center gap-3">
      <PersonAvatar name={name} photoUrl={photoUrl} />
      <div>
        <p className="font-medium">{role}</p>
        <p className="text-muted-foreground">{name}</p>
      </div>
    </div>
  );
}
