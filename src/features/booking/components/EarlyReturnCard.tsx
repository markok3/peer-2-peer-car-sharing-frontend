"use client";

import { CalendarCheck, CalendarClock, CalendarX } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import type { Booking } from "../models/Booking";
import type { AcceptEarlyReturnRequest, RequestEarlyReturnRequest } from "../models/EarlyReturnRequests";
import { formatLongTripDate } from "../models/tripDates";
import { AcceptEarlyReturnDialog } from "./AcceptEarlyReturnDialog";
import { ConfirmActionButton } from "./ConfirmActionButton";
import { DeclineEarlyReturnDialog } from "./DeclineEarlyReturnDialog";
import { RequestEarlyReturnDialog } from "./RequestEarlyReturnDialog";

/** What `useTrip(...).earlyReturn` offers. */
type EarlyReturnActions = {
  canRequest: boolean;
  window: { first: string; last: string; any: boolean } | null;
  canAnswer: boolean;
  canWithdraw: boolean;
  request: (request: RequestEarlyReturnRequest) => Promise<unknown>;
  withdraw: () => Promise<unknown>;
  accept: (request: AcceptEarlyReturnRequest) => Promise<unknown>;
  decline: (message: string | null) => Promise<unknown>;
};

type EarlyReturnCardProps = {
  trip: Booking;
  side: "renter" | "host";
  actions: EarlyReturnActions;
  saving: boolean;
};

/**
 * Ending the trip early, on the trip page. During the trip the renter can ask to return on an earlier day; an open
 * request shows on both sides (the renter can withdraw it, the host accepts or declines it), and the answer stays
 * visible: the new return day and any money the host gave back.
 */
export function EarlyReturnCard({ trip, side, actions, saving }: EarlyReturnCardProps) {
  const earlyReturn = trip.earlyReturn;
  const renter = side === "renter";
  const host = trip.hostFirstName ?? "The host";
  const renterName = trip.renterFirstName ?? "The renter";
  const underWay = trip.status === "IN_PROGRESS";

  if (earlyReturn?.status === "REQUESTED" && underWay) {
    return (
      <Alert variant="warning">
        <CalendarClock />
        <AlertTitle>
          {renter
            ? `You asked to return the car on ${formatLongTripDate(earlyReturn.returnDate)}`
            : `${renterName} wants to return the car early`}
        </AlertTitle>
        <AlertDescription className="flex flex-col items-start gap-3">
          <span>
            {renter
              ? `Waiting for ${host}. Until they accept, your trip ends on ${formatLongTripDate(earlyReturn.bookedReturnDate)}.`
              : `On ${formatLongTripDate(earlyReturn.returnDate)} instead of ${formatLongTripDate(earlyReturn.bookedReturnDate)}.`}
            {earlyReturn.renterMessage &&
              ` ${renter ? "You wrote" : "They wrote"}: "${earlyReturn.renterMessage}"`}
          </span>
          {renter && actions.canWithdraw && (
            <ConfirmActionButton
              label="Withdraw request"
              title="Withdraw your request?"
              description={`Your trip keeps ending on ${formatLongTripDate(earlyReturn.bookedReturnDate)}. You can ask for another day afterwards.`}
              confirmLabel="Withdraw"
              variant="outline"
              busy={saving}
              onConfirm={() => actions.withdraw().then(() => toast.success("Request withdrawn."))}
            />
          )}
          {!renter && actions.canAnswer && (
            <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
              <AcceptEarlyReturnDialog
                trip={trip}
                earlyReturn={earlyReturn}
                disabled={saving}
                onAccept={(request) =>
                  actions
                    .accept(request)
                    .then(() => toast.success("Early return accepted. The days are free on your calendar."))
                }
              />
              <DeclineEarlyReturnDialog
                renterFirstName={trip.renterFirstName}
                earlyReturn={earlyReturn}
                disabled={saving}
                onDecline={(message) => actions.decline(message).then(() => toast.success("Early return declined."))}
              />
            </div>
          )}
        </AlertDescription>
      </Alert>
    );
  }

  if (earlyReturn?.status === "ACCEPTED") {
    const refund = earlyReturn.refundAmount ?? 0;
    return (
      <Alert variant="success">
        <CalendarCheck />
        <AlertTitle>Returning early on {formatLongTripDate(earlyReturn.returnDate)}</AlertTitle>
        <AlertDescription>
          {renter
            ? `${host} agreed. The trip was booked until ${formatLongTripDate(earlyReturn.bookedReturnDate)}. `
            : `You agreed. The trip was booked until ${formatLongTripDate(earlyReturn.bookedReturnDate)}. `}
          {refund > 0
            ? renter
              ? `${host} gave back ${formatPrice(refund, trip.totalPriceCurrency)} for the unused days, to the card you paid with.`
              : `You gave back ${formatPrice(refund, trip.totalPriceCurrency)} for the unused days.`
            : "The unused days weren't refunded."}
          {earlyReturn.hostMessage && ` ${renter ? `${host} wrote` : "You wrote"}: "${earlyReturn.hostMessage}"`}
        </AlertDescription>
      </Alert>
    );
  }

  const declined = earlyReturn?.status === "DECLINED" && underWay;
  if (!actions.canRequest && !declined) {
    return null;
  }

  return (
    <div className="flex flex-col gap-3">
      {declined && earlyReturn && (
        <Alert variant="info">
          <CalendarX />
          <AlertTitle>
            {renter ? `${host} kept the booked return day` : "You kept the booked return day"}
          </AlertTitle>
          <AlertDescription>
            The trip ends on {formatLongTripDate(earlyReturn.bookedReturnDate)}.
            {earlyReturn.hostMessage && ` ${renter ? `${host} wrote` : "You wrote"}: "${earlyReturn.hostMessage}"`}
          </AlertDescription>
        </Alert>
      )}
      {renter && actions.canRequest && actions.window && (
        <Card>
          <CardHeader>
            <CardTitle>Need to return the car early?</CardTitle>
            <CardDescription>
              Ask {host} to end the trip on an earlier day. Unused days are only refunded if {host} chooses to.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RequestEarlyReturnDialog
              trip={trip}
              first={actions.window.first}
              last={actions.window.last}
              disabled={saving}
              className="w-full sm:w-auto"
              onRequest={(request) =>
                actions.request(request).then(() => toast.success(`Request sent. ${host} will answer here.`))
              }
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
