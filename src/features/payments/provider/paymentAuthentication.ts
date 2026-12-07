import { env } from "@/config/env";
import type { PaymentAuthenticationOutcome } from "./paymentAuthenticationContract";

/**
 * Lets the renter confirm a payment with their bank. Only the Stripe gateway ever asks for it (the fake gateway
 * authorizes at once), so without Stripe's publishable key there is nothing to show. Stripe's SDK is loaded only when
 * a bank actually asks.
 *
 * @param clientToken the opaque token of a trip authorization in `ACTION_REQUIRED`
 */
export async function authenticatePayment(clientToken: string): Promise<PaymentAuthenticationOutcome> {
  if (!env.stripePublishableKey) {
    return { ok: false, message: "Your bank wants to confirm this payment, but card payments aren't set up here." };
  }
  const { authenticateWithStripe } = await import("./stripe/stripePaymentAuthentication");
  return authenticateWithStripe(clientToken);
}

export type { PaymentAuthenticationOutcome } from "./paymentAuthenticationContract";
