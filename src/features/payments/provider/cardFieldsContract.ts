/**
 * What the app needs from a payment provider's card fields, in our own words. Components and hooks use only this;
 * each provider implements it in its own folder (`provider/fake`, `provider/stripe`), the only place that may import
 * the provider's SDK. See docs/payments/payments-v3-plan-stripe-checked.md (backend repo), section 8.
 */
export type CardSetupOutcome = { ok: true } | { ok: false; message: string };

export type CardFieldsHandle = {
  /** The person filled in the card fields and the provider thinks they look right. */
  complete: boolean;
  /**
   * The bank is checking the card (3-D Secure may show the bank's own window over the page). While true, the dialog
   * around the fields must not trap focus or clicks, or the bank's window can't be used.
   */
  confirming: boolean;
  /** Asks the provider to show what is wrong in its fields (called when the form is submitted). */
  showErrors(): void;
  /**
   * Confirms the card with the bank (3-D Secure if the bank asks) for a card setup our backend started.
   *
   * @param clientToken the opaque token of `CardSetup`
   */
  confirmCardSetup(clientToken: string, holderName: string): Promise<CardSetupOutcome>;
  /** Clears the fields after a card was saved. */
  clear(): void;
};
