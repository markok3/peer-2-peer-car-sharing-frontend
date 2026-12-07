import type { CancellationReason } from "./Booking";

/** Backend `CancelBookingRequest`: the host always sends a reason; the message is optional. */
export type CancelBookingRequest = {
  reason: CancellationReason | null;
  message: string | null;
};
