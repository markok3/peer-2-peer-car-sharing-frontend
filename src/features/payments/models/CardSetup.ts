/**
 * Saving a new card has started (planned `POST /v1/payments/me/card-setups`). The token is opaque: only the card
 * fields of the payment provider (`provider/`) use it to confirm the card with the bank.
 */
export type CardSetup = {
  setupId: string;
  clientToken: string;
};
