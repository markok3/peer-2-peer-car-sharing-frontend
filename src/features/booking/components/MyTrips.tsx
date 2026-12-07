"use client";

import Link from "next/link";
import { CarFront, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMyTrips } from "../hooks/useMyTrips";
import type { Booking } from "../models/Booking";
import { formatDeadline } from "../models/tripDates";
import { TripCard } from "./TripCard";
import { TripListSkeleton } from "./BookingSkeletons";
import { TripListEmpty, TripListError } from "./TripListStates";

/** The renter's trips (/trips): Upcoming and Past. */
export function MyTrips() {
  const trips = useMyTrips();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-h2">Trips</h1>
      {trips.failed && !trips.tabs ? (
        <TripListError message={trips.errorMessage} onRetry={trips.retry} />
      ) : trips.loading || !trips.tabs ? (
        <TripListSkeleton />
      ) : (
        <Tabs defaultValue="upcoming">
          <TabsList>
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="past">Past</TabsTrigger>
          </TabsList>
          <TabsContent value="upcoming" className="flex flex-col gap-3 pt-2">
            {trips.tabs.upcoming.length === 0 ? (
              <TripListEmpty
                icon={<CarFront />}
                title="No trips yet"
                description="Find a car for your next trip. Many cars can be booked instantly."
                action={
                  <Button asChild>
                    <Link href="/search">Find a car</Link>
                  </Button>
                }
              />
            ) : (
              trips.tabs.upcoming.map((trip) => (
                <TripCard
                  key={trip.id}
                  trip={trip}
                  href={`/trips/${trip.id}`}
                  person={hostOf(trip)}
                  detail={
                    trip.status === "REQUESTED" && trip.responseDeadline
                      ? `The host answers by ${formatDeadline(trip.responseDeadline)}`
                      : undefined
                  }
                />
              ))
            )}
          </TabsContent>
          <TabsContent value="past" className="flex flex-col gap-3 pt-2">
            {trips.tabs.past.length === 0 ? (
              <TripListEmpty icon={<History />} title="No past trips" description="Your finished trips show up here." />
            ) : (
              trips.tabs.past.map((trip) => (
                <TripCard key={trip.id} trip={trip} href={`/trips/${trip.id}`} person={hostOf(trip)} />
              ))
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

/** "Hosted by Ana" with the host's photo, once the backend knows the host's profile. */
function hostOf(trip: Booking) {
  return trip.hostFirstName ? { label: "Hosted by", name: trip.hostFirstName, photoUrl: trip.hostPhotoUrl } : undefined;
}
