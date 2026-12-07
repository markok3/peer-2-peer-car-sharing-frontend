"use client";

import { Check } from "lucide-react";
import type { Booking } from "../models/Booking";
import { formatTripDate } from "../models/tripDates";
import { ConfirmActionButton } from "./ConfirmActionButton";
import { DeclineRequestDialog } from "./DeclineRequestDialog";

type RequestActionsProps = {
  request: Booking;
  /** Other open requests for some of the same days. */
  overlappingCount: number;
  saving: boolean;
  onAccept: () => Promise<unknown>;
  onDecline: (message: string | null) => Promise<unknown>;
  className?: string;
};

const requestsLabel = (count: number) => (count === 1 ? "1 overlapping request" : `${count} overlapping requests`);

/** Accept (primary, asks first and names the requests it declines) and Decline (outline, optional message). */
export function RequestActions({ request, overlappingCount, saving, onAccept, onDecline, className }: RequestActionsProps) {
  return (
    <div className={className ?? "flex flex-wrap gap-2"}>
      <ConfirmActionButton
        label={
          <>
            <Check /> Accept
          </>
        }
        title={`Accept ${request.renterFirstName ?? "this renter"}'s request?`}
        description={
          <>
            The trip from {formatTripDate(request.startDate)} to {formatTripDate(request.endDate)} is confirmed and
            the days are booked.
            {overlappingCount > 0 && <> Accepting declines {requestsLabel(overlappingCount)} for the same days.</>}
          </>
        }
        confirmLabel="Accept request"
        onConfirm={onAccept}
        busy={saving}
      />
      <DeclineRequestDialog renterFirstName={request.renterFirstName} onDecline={onDecline} disabled={saving} />
    </div>
  );
}
