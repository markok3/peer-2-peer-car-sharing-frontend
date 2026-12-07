import { formatFee } from "@/lib/format";
import type { DeliveryOffer } from "./Delivery";
import type { Money } from "./Listing";

/** "€10" or "€1.50": cents only when there are some. */
export function feeLabel(fee: Money): string {
  return formatFee(fee.amount, fee.currency);
}

/** "Free" or "€10 + €1/km": what address delivery costs, before the trip length. */
export function deliveryFeeText(offer: DeliveryOffer): string {
  const base = offer.baseFee.amount === 0 && !offer.feePerKm ? "Free" : feeLabel(offer.baseFee);
  return offer.feePerKm ? `${base} + ${feeLabel(offer.feePerKm)}/km` : base;
}

/** "Free for trips of 7 days or more", or null. */
export function freeDeliveryText(offer: DeliveryOffer): string | null {
  return offer.freeFromDays ? `Free for trips of ${offer.freeFromDays} days or more` : null;
}
