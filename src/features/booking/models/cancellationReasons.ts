import type { CancellationReason } from "./Booking";

/** The reasons a host picks from when cancelling, in the order shown. */
export const hostCancellationReasons: { value: CancellationReason; label: string }[] = [
  { value: "CAR_UNAVAILABLE", label: "I need the car on these days" },
  { value: "CAR_NEEDS_REPAIR", label: "The car needs a repair or a service" },
  { value: "PERSONAL_REASONS", label: "Personal reasons" },
  { value: "OTHER", label: "Something else" },
];

const labels: Record<CancellationReason, string> = {
  CAR_UNAVAILABLE: "The car isn't available on these days",
  CAR_NEEDS_REPAIR: "The car needs a repair or a service",
  PERSONAL_REASONS: "Personal reasons",
  PLANS_CHANGED: "Plans changed",
  OTHER: "Other",
  SAFETY_CONCERN: "A safety concern",
  LISTING_REMOVED: "The car was taken off the platform",
  ACCOUNT_RESTRICTED: "An account was restricted",
  CAR_DELISTED: "The host took the car off the platform",
};

export const cancellationReasonLabel = (reason: CancellationReason) => labels[reason];
