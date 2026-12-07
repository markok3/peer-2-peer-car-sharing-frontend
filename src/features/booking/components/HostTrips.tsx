"use client";

import { CalendarCheck, Car, History, Inbox, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useHostTrips } from "../hooks/useMyTrips";
import type { Booking } from "../models/Booking";
import { formatDeadline, formatTripDate } from "../models/tripDates";
import { RequestActions } from "./RequestActions";
import { TripCard } from "./TripCard";
import { TripListSkeleton } from "./BookingSkeletons";
import { TripListEmpty, TripListError } from "./TripListStates";

const overlapLabel = (count: number) => (count === 1 ? "Overlaps with 1 other request" : `Overlaps with ${count} other requests`);

/**
 * The host's trips (/host/trips): Requests (answer them here), Upcoming, In progress and History. A request that
 * asks for some of the same days as another one says so; accepting one declines the others.
 */
export function HostTrips() {
  const trips = useHostTrips();

  const list = (items: Booking[], empty: React.ReactNode) =>
    items.length === 0
      ? empty
      : items.map((trip) => (
          <TripCard
            key={trip.id}
            trip={trip}
            href={`/host/trips/${trip.id}`}
            person={trip.renterFirstName ? { label: "Renter:", name: trip.renterFirstName, photoUrl: null } : undefined}
          />
        ));

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-h2">Trips</h1>
      {trips.errorMessage && trips.tabs && (
        <Alert variant="error">
          <AlertDescription>{trips.errorMessage}</AlertDescription>
        </Alert>
      )}
      {trips.failed && !trips.tabs ? (
        <TripListError message={trips.errorMessage} onRetry={trips.retry} />
      ) : trips.loading || !trips.tabs ? (
        <TripListSkeleton />
      ) : (
        <Tabs defaultValue={trips.tabs.requests.length > 0 ? "requests" : "upcoming"}>
          <TabsList className="w-full justify-start overflow-x-auto sm:w-fit">
            <TabsTrigger value="requests">
              Requests
              {trips.tabs.requests.length > 0 && <Badge variant="warning-soft">{trips.tabs.requests.length}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="in-progress">In progress</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>

          <TabsContent value="requests" className="flex flex-col gap-3 pt-2">
            {trips.tabs.requests.length === 0 ? (
              <TripListEmpty icon={<Inbox />} title="No requests" description="Requests to book your cars show up here." />
            ) : (
              trips.tabs.requests.map((request) => {
                const overlapping = trips.overlaps[request.id] ?? [];
                return (
                  <TripCard
                    key={request.id}
                    trip={request}
                    href={`/host/trips/${request.id}`}
                    detail={
                      <>
                        {request.renterFirstName ?? "A renter"}
                        {request.responseDeadline && ` · Answer by ${formatDeadline(request.responseDeadline)}`}
                      </>
                    }
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      {overlapping.length > 0 ? (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Badge variant="warning-soft" tabIndex={0}>
                              <TriangleAlert /> {overlapLabel(overlapping.length)}
                            </Badge>
                          </TooltipTrigger>
                          <TooltipContent>
                            {overlapping
                              .map((other) => `${other.renterFirstName ?? "Renter"}: ${formatTripDate(other.startDate)} to ${formatTripDate(other.endDate)}`)
                              .join(", ")}
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        <span />
                      )}
                      <RequestActions
                        request={request}
                        overlappingCount={overlapping.length}
                        saving={trips.saving}
                        className="grid grid-cols-2 gap-2 sm:flex"
                        onAccept={() =>
                          trips.accept(request.id).then(() => toast.success("Request accepted. The trip is confirmed."))
                        }
                        onDecline={(message) =>
                          trips.decline(request.id, message).then(() => toast.success("Request declined."))
                        }
                      />
                    </div>
                  </TripCard>
                );
              })
            )}
          </TabsContent>
          <TabsContent value="upcoming" className="flex flex-col gap-3 pt-2">
            {list(
              trips.tabs.upcoming,
              <TripListEmpty icon={<CalendarCheck />} title="No upcoming trips" description="Confirmed trips show up here." />,
            )}
          </TabsContent>
          <TabsContent value="in-progress" className="flex flex-col gap-3 pt-2">
            {list(
              trips.tabs.inProgress,
              <TripListEmpty icon={<Car />} title="No trips under way" description="Trips the renter has started show up here." />,
            )}
          </TabsContent>
          <TabsContent value="history" className="flex flex-col gap-3 pt-2">
            {list(
              trips.tabs.history,
              <TripListEmpty icon={<History />} title="No past trips" description="Completed, declined and expired trips show up here." />,
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
