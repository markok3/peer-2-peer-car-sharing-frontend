"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { InspectionWizard, type InspectionStage } from "@/features/inspections";
import { useTrip } from "../hooks/useTrip";
import { formatTripDate } from "../models/tripDates";
import { CarThumbnail } from "./CarThumbnail";

type TripInspectionViewProps = {
  bookingId: string;
  stage: InspectionStage;
  /**
   * Check-in only: the trip's security deposit card (payments' `TripDepositCard`, passed in by the app page), shown
   * above the inspection while the trip waits to start, so the renter can hold the deposit without leaving it.
   */
  securityDeposit?: ReactNode;
};

/**
 * The renter's check-in (`/trips/[id]/check-in`) or check-out (`/trips/[id]/check-out`): the trip on top, the guided
 * inspection below. Finishing it starts the trip (check-in) or ends it (check-out), then goes back to the trip.
 */
export function TripInspectionView({ bookingId, stage, securityDeposit }: TripInspectionViewProps) {
  const view = useTrip(bookingId);
  const router = useRouter();
  const trip = view.trip;
  const tripHref = `/trips/${bookingId}`;
  const checkIn = stage === "CHECK_IN";
  // Opened again after the trip started (or ended): finishing only goes back to the trip.
  const alreadyMoved = trip !== null && trip.status !== (checkIn ? "CONFIRMED" : "IN_PROGRESS");

  const header = (
    <div className="flex flex-col gap-3">
      <Button asChild variant="ghost" size="sm" className="w-fit">
        <Link href={tripHref}>
          <ArrowLeft /> Trip
        </Link>
      </Button>
      {trip && (
        <div className="flex items-center gap-3">
          <CarThumbnail url={trip.thumbnailUrl} alt={trip.carName ?? "Car"} className="w-20" />
          <div className="min-w-0">
            <p className="truncate text-label">{trip.carName ?? "Your car"}</p>
            <p className="text-caption text-muted-foreground">
              {formatTripDate(trip.startDate)} to {formatTripDate(trip.endDate)}
              {trip.city ? ` · ${trip.city}` : ""}
            </p>
          </div>
        </div>
      )}
      {checkIn && trip?.status === "CONFIRMED" && trip.securityDepositAmount !== null && securityDeposit}
    </div>
  );

  const onFinished = async () => {
    if (!alreadyMoved) {
      await (checkIn ? view.start.run() : view.end.run());
      toast.success(checkIn ? "Check-in saved. Enjoy the drive!" : "Check-out saved. Thanks for driving with us.");
    }
    router.push(tripHref);
  };

  return (
    <InspectionWizard
      bookingId={bookingId}
      stage={stage}
      header={header}
      deliveryPoint={trip?.delivery ? { latitude: trip.delivery.latitude, longitude: trip.delivery.longitude } : null}
      onFinished={onFinished}
      backLink={
        <Button asChild variant="outline" size="sm">
          <Link href={tripHref}>Back to the trip</Link>
        </Button>
      }
    />
  );
}
