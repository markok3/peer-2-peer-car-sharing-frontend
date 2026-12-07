import { Badge } from "@/components/ui/badge";
import type { TripPaymentStatus } from "../models/TripPayment";

const LOOK: Record<TripPaymentStatus, { label: string; variant: React.ComponentProps<typeof Badge>["variant"] }> = {
  AUTHORIZED: { label: "On hold", variant: "warning" },
  CAPTURED: { label: "Paid", variant: "success" },
  PARTLY_REFUNDED: { label: "Partly refunded", variant: "info" },
  REFUNDED: { label: "Refunded", variant: "info" },
  VOIDED: { label: "Released", variant: "secondary" },
  FAILED: { label: "Failed", variant: "destructive" },
};

/** Status of a trip payment in the renter's words. */
export function TripPaymentBadge({ status }: { status: TripPaymentStatus }) {
  const look = LOOK[status];
  return <Badge variant={look.variant}>{look.label}</Badge>;
}
