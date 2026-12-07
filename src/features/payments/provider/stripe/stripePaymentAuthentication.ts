import type { PaymentAuthenticationOutcome } from "../paymentAuthenticationContract";
import { getStripe } from "./stripeClient";

/**
 * 3-D Secure for a hold our backend already confirmed with a saved card: Stripe shows the bank's window in its own
 * modal and resolves once the renter finished (or closed) it. Our backend then reads the result from Stripe.
 */
export async function authenticateWithStripe(clientToken: string): Promise<PaymentAuthenticationOutcome> {
  const stripe = await getStripe();
  if (!stripe) return { ok: false, message: "The payment form could not be loaded. Try again." };
  const { error } = await stripe.handleNextAction({ clientSecret: clientToken });
  if (error) return { ok: false, message: error.message ?? "Your bank didn't confirm the payment." };
  return { ok: true };
}
