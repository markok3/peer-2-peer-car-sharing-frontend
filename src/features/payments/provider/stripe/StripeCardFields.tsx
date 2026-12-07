"use client";

import { useCallback, useContext, useMemo, useState, createContext } from "react";
import { useTheme } from "next-themes";
import { loadStripe, type Stripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { env } from "@/config/env";
import { CardFieldsContext } from "../cardFieldsContext";
import type { CardFieldsHandle, CardSetupOutcome } from "../cardFieldsContract";
import { stripeAppearance, stripeFonts } from "./stripeAppearance";

// The only place in the app that imports Stripe's SDK for cards. Card number, expiry and CVC are Stripe's iframes
// (PCI SAQ A): they never reach our pages' code or our servers.

let stripePromise: Promise<Stripe | null> | null = null;

function getStripe() {
  stripePromise ??= loadStripe(env.stripePublishableKey);
  return stripePromise;
}

/**
 * Stripe's Payment Element, cards only (no Link, no wallets), in Stripe's deferred mode: the fields show before our
 * backend starts the card setup. Confirming first turns the fields into a payment method, then confirms the setup by
 * its client secret (3-D Secure in Stripe's modal), so the dialog may re-render while the bank's window is open.
 */
export function StripeCardFieldsProvider({ children }: { children: React.ReactNode }) {
  const { resolvedTheme } = useTheme();
  const options = useMemo(
    () => ({
      mode: "setup" as const,
      currency: "eur",
      paymentMethodTypes: ["card"],
      paymentMethodCreation: "manual" as const,
      appearance: stripeAppearance(resolvedTheme === "dark"),
      fonts: stripeFonts,
    }),
    [resolvedTheme],
  );
  return (
    <Elements stripe={getStripe()} options={options}>
      <StripeHandleProvider>{children}</StripeHandleProvider>
    </Elements>
  );
}

const CompleteContext = createContext<(complete: boolean) => void>(() => {});

function StripeHandleProvider({ children }: { children: React.ReactNode }) {
  const stripe = useStripe();
  const elements = useElements();
  const [complete, setComplete] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const confirmCardSetup = useCallback(
    async (clientToken: string, holderName: string): Promise<CardSetupOutcome> => {
      if (!stripe || !elements) return { ok: false, message: "The card form is still loading. Try again." };
      const submitted = await elements.submit();
      if (submitted.error) return { ok: false, message: submitted.error.message ?? "Check your card details." };
      const created = await stripe.createPaymentMethod({
        elements,
        params: { billing_details: { name: holderName } },
      });
      if (created.error) return { ok: false, message: created.error.message ?? "Check your card details." };
      setConfirming(true);
      try {
        const result = await stripe.confirmCardSetup(clientToken, { payment_method: created.paymentMethod.id });
        if (result.error) {
          return { ok: false, message: result.error.message ?? "Your bank didn't confirm this card." };
        }
        return result.setupIntent.status === "succeeded"
          ? { ok: true }
          : { ok: false, message: "Your bank didn't confirm this card. Try again or use another card." };
      } finally {
        setConfirming(false);
      }
    },
    [stripe, elements],
  );

  const handle = useMemo<CardFieldsHandle>(
    () => ({
      complete,
      confirming,
      showErrors: () => void elements?.submit(),
      confirmCardSetup,
      clear: () => {
        elements?.getElement("payment")?.clear();
        setComplete(false);
      },
    }),
    [complete, confirming, elements, confirmCardSetup],
  );

  return (
    <CompleteContext.Provider value={setComplete}>
      <CardFieldsContext.Provider value={{ handle, Fields: StripeCardFields }}>{children}</CardFieldsContext.Provider>
    </CompleteContext.Provider>
  );
}

function StripeCardFields({ disabled }: { disabled?: boolean }) {
  const setComplete = useContext(CompleteContext);
  return (
    <PaymentElement
      options={{
        layout: "tabs",
        readOnly: disabled,
        wallets: { applePay: "never", googlePay: "never", link: "never" },
        terms: { card: "never" },
        fields: { billingDetails: { name: "never" } },
      }}
      onChange={(event) => setComplete(event.complete)}
    />
  );
}
