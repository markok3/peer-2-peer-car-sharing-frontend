import { CalendarCheck, Car, CircleCheck, CircleX, Clock, Hourglass, Ban } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { Booking } from "../models/Booking";
import { formatDeadline, formatLongTripDate } from "../models/tripDates";

type TripStatusAlertProps = {
  trip: Booking;
  /** Whose page it is: the texts speak to that side. */
  side: "renter" | "host";
};

/** What the trip's status means for this side, and what happens next. */
export function TripStatusAlert({ trip, side }: TripStatusAlertProps) {
  const renter = side === "renter";
  switch (trip.status) {
    case "REQUESTED":
      return (
        <Alert variant="warning">
          <Hourglass />
          <AlertTitle>{renter ? "Waiting for the host" : `${trip.renterFirstName ?? "A renter"} wants to book`}</AlertTitle>
          <AlertDescription>
            {trip.responseDeadline
              ? renter
                ? `The host answers by ${formatDeadline(trip.responseDeadline)}. You won't be charged unless they accept.`
                : `Accept or decline by ${formatDeadline(trip.responseDeadline)}, or the request expires.`
              : "The host answers within 24 hours."}
          </AlertDescription>
        </Alert>
      );
    case "CONFIRMED":
      return (
        <Alert variant="info">
          <CalendarCheck />
          <AlertTitle>{renter ? "You're booked" : "Booked"}</AlertTitle>
          <AlertDescription>
            {renter
              ? `Pick up the car on ${formatLongTripDate(trip.startDate)} and start the trip here.`
              : `The renter picks up the car on ${formatLongTripDate(trip.startDate)}.`}
          </AlertDescription>
        </Alert>
      );
    case "IN_PROGRESS":
      return (
        <Alert variant="primary">
          <Car />
          <AlertTitle>Trip in progress</AlertTitle>
          <AlertDescription>
            {renter
              ? `Return the car on ${formatLongTripDate(trip.endDate)} and end the trip here.`
              : `The car comes back on ${formatLongTripDate(trip.endDate)}.`}
          </AlertDescription>
        </Alert>
      );
    case "COMPLETED":
      return (
        <Alert variant="success">
          <CircleCheck />
          <AlertTitle>Trip completed</AlertTitle>
          <AlertDescription>{renter ? "Thanks for driving with us." : "The car is back."}</AlertDescription>
        </Alert>
      );
    case "DECLINED":
      return (
        <Alert variant="error">
          <CircleX />
          <AlertTitle>Request declined</AlertTitle>
          <AlertDescription>
            {trip.declineReason === "DATES_TAKEN"
              ? "These dates are no longer available. You weren't charged."
              : trip.declineMessage
                ? `${renter ? "The host wrote" : "You wrote"}: "${trip.declineMessage}"`
                : renter
                  ? "The host can't take this request. You weren't charged."
                  : "You declined this request."}
          </AlertDescription>
        </Alert>
      );
    case "EXPIRED":
      return (
        <Alert>
          <Clock />
          <AlertTitle>Request expired</AlertTitle>
          <AlertDescription>
            {renter ? "The host didn't answer in time. You weren't charged." : "You didn't answer in time."}
          </AlertDescription>
        </Alert>
      );
    case "CANCELLED":
      return (
        <Alert>
          <Ban />
          <AlertTitle>Cancelled</AlertTitle>
          <AlertDescription>This trip was cancelled.</AlertDescription>
        </Alert>
      );
  }
}
