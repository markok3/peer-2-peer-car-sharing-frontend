import { loadStripe, type Stripe } from "@stripe/stripe-js";
import { env } from "@/config/env";

let stripePromise: Promise<Stripe | null> | null = null;

/** Stripe.js, loaded once per page with the publishable key (the only Stripe key the browser ever has). */
export function getStripe() {
  stripePromise ??= loadStripe(env.stripePublishableKey);
  return stripePromise;
}
