/**
 * A card the renter saved (planned backend `PaymentMethodResponse`, payments plan v1 section 6). We only ever get the
 * brand, last four digits, expiry and holder's name: the full number stays with the payment provider.
 */
export type PaymentMethod = {
  id: string;
  /** Lower case, as the provider names it in our API: "visa", "mastercard", "amex", "maestro", ... */
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
  holderName: string | null;
  isDefault: boolean;
  /** False while the card pays for a trip that is not finished. */
  canRemove: boolean;
  removalBlockedReason: string | null;
};

/** A saved card as the Payments tab shows it. */
export type PaymentMethodView = PaymentMethod & {
  /** "Visa •••• 4242" */
  label: string;
  /** "Expires 04/2028" */
  expiry: string;
  expired: boolean;
};
