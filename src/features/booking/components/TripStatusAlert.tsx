import { CalendarCheck, Car, CircleCheck, CircleX, Clock, Hourglass, Ban } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { Booking } from "../models/Booking";
import { cancellationReasonLabel } from "../models/cancellationReasons";
import { formatDeadline, formatLongTripDate } from "../models/tripDates";
import { returnDay } from "../models/earlyReturn";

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
              ? `Return the car on ${formatLongTripDate(returnDay(trip))} and end the trip here.`
              : `The car comes back on ${formatLongTripDate(returnDay(trip))}.`}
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
          <AlertTitle>{trip.declineReason === "ACCOUNT_RESTRICTED" ? "Request ended" : "Request declined"}</AlertTitle>
          <AlertDescription>
            {trip.declineReason === "DATES_TAKEN"
              ? "These dates are no longer available. You weren't charged."
              : trip.declineReason === "ACCOUNT_RESTRICTED"
                ? `Our support team ended this request because an account involved in the trip was restricted.${renter ? " You weren't charged." : ""}`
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
          <AlertTitle>{cancelledTitle(trip, renter)}</AlertTitle>
          <AlertDescription className="flex flex-col gap-1">
            {trip.cancelReason && <span>Reason: {cancellationReasonLabel(trip.cancelReason)}.</span>}
            {trip.cancelMessage && (
              <span>
                {trip.cancelledBy === "SUPPORT"
                  ? "Our support team wrote"
                  : (trip.cancelledBy === "HOST") === renter
                    ? "The host wrote"
                    : "You wrote"}
                : &ldquo;{trip.cancelMessage}
                &rdquo;
              </span>
            )}
            <span>
              {renter
                ? trip.cancelledBy === "SUPPORT" || trip.cancelledBy === "HOST"
                  ? "You get back everything you paid, on the card you paid with."
                  : "Any refund goes back to the card you paid with."
                : "The days are free again on your calendar."}
            </span>
          </AlertDescription>
        </Alert>
      );
  }
}

/** Who cancelled, said to this side; older cancellations don't say who. */
function cancelledTitle(trip: Booking, renter: boolean) {
  if (trip.cancelledBy === "HOST") return renter ? "The host cancelled this trip" : "You cancelled this trip";
  if (trip.cancelledBy === "RENTER") return renter ? "You cancelled this trip" : "The renter cancelled this trip";
  if (trip.cancelledBy === "SUPPORT") return "Our support team cancelled this trip";
  return "Cancelled";
}
