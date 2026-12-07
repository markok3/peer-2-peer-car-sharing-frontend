/**
 * Confirming a payment with the renter's bank (3-D Secure) when the bank asks for it, in our own words. Each provider
 * implements it in its own folder; see cardFieldsContract.ts.
 */
export type PaymentAuthenticationOutcome = { ok: true } | { ok: false; message: string };
