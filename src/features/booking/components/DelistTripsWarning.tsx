"use client";

import { CalendarX, Car, CircleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useCarTripCounts } from "../hooks/useCarTripCounts";

const trips = (count: number) => (count === 1 ? "1 upcoming trip" : `${count} upcoming trips`);
const cancellations = (count: number) => (count === 1 ? "a host cancellation" : "host cancellations");

/**
 * What delisting a car does to its trips, with the real numbers (car removal v1): shown in listing's Delist dialog
 * through its `warning` slot. A car out on a trip can't be delisted; confirmed trips are cancelled as the host's.
 */
export function DelistTripsWarning({ listingId }: { listingId: string }) {
  const { counts, loading, failed } = useCarTripCounts(listingId);

  if (loading && !counts) return <Skeleton className="h-16 w-full" />;
  if (failed || !counts) {
    return (
      <Alert variant="warning">
        <CircleAlert />
        <AlertDescription>
          We couldn&apos;t load this car&apos;s trips. Any upcoming confirmed trips will be cancelled and count as host
          cancellations.
        </AlertDescription>
      </Alert>
    );
  }
  if (counts.underWay > 0) {
    return (
      <Alert variant="error">
        <Car />
        <AlertTitle>This car is out on a trip</AlertTitle>
        <AlertDescription>You can delist it once the renter has returned it and the trip has ended.</AlertDescription>
      </Alert>
    );
  }
  if (counts.upcoming > 0) {
    return (
      <Alert variant="warning">
        <CalendarX />
        <AlertTitle>This will cancel {trips(counts.upcoming)}</AlertTitle>
        <AlertDescription>
          {counts.upcoming === 1 ? "It counts" : "They count"} as {cancellations(counts.upcoming)}. The renters get
          everything back and we email them right away.
        </AlertDescription>
      </Alert>
    );
  }
  return (
    <Alert>
      <CalendarX />
      <AlertDescription>This car has no upcoming trips, so nothing gets cancelled.</AlertDescription>
    </Alert>
  );
}
