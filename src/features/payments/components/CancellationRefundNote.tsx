"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/format";
import { useCancellationRefund } from "../hooks/useCancellationRefund";

/**
 * In the renter's "Cancel trip" dialog: what they get back if they cancel now, by the refund policy of their payment
 * (everything until 24 hours before pick-up or within an hour of booking, otherwise all but the first day).
 */
export function CancellationRefundNote({ bookingId, active }: { bookingId: string; active: boolean }) {
  const result = useCancellationRefund(bookingId, active);
  if (result.state === "loading") return <Skeleton className="h-5 w-3/4" />;
  if (result.state === "none") return null;

  const { refund } = result;
  if (!refund.charged) {
    return <p>Nothing has been charged yet. The hold on your card is released.</p>;
  }
  const back = formatPrice(refund.refund.amount, refund.refund.currency);
  if (refund.fullRefund) {
    return <p>You get back {back}, everything you paid, to the card you paid with.</p>;
  }
  if (refund.refund.amount === 0) {
    return <p>Pick-up is less than 24 hours away, so the trip&apos;s price can&apos;t be refunded any more.</p>;
  }
  const paid = formatPrice(refund.amount.amount, refund.amount.currency);
  return (
    <p>
      You get back {back} of the {paid} you paid. Pick-up is less than 24 hours away, so the first day&apos;s price is
      kept.
    </p>
  );
}
