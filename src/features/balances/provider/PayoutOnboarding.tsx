"use client";

import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { env } from "@/config/env";
import type { PayoutProvider } from "../models/PayoutAccount";
import { FakePayoutOnboarding } from "./fake/FakePayoutOnboarding";
import type { PayoutOnboardingProps } from "./payoutOnboardingContract";
import { StripePayoutDeposits } from "./stripe/StripePayoutDeposits";
import { StripePayoutOnboarding } from "./stripe/StripePayoutOnboarding";

/** The provider's onboarding form for the host's payout account: Stripe's embedded form, or a test stand-in. */
export function PayoutOnboarding({ provider, onExit }: PayoutOnboardingProps & { provider: PayoutProvider }) {
  if (provider === "fake") {
    return <FakePayoutOnboarding onExit={onExit} />;
  }
  if (!env.stripePublishableKey) {
    return <MissingKey />;
  }
  return <StripePayoutOnboarding onExit={onExit} />;
}

/** The provider's view of money on its way to the host's bank; nothing for the test stand-in. */
export function PayoutDeposits({ provider }: { provider: PayoutProvider }) {
  if (provider === "fake") {
    return null;
  }
  if (!env.stripePublishableKey) {
    return <MissingKey />;
  }
  return <StripePayoutDeposits />;
}

function MissingKey() {
  return (
    <Alert variant="error">
      <AlertCircle />
      <AlertTitle>Payouts cannot be set up here</AlertTitle>
      <AlertDescription>This site is missing its payment provider key. Please try again later.</AlertDescription>
    </Alert>
  );
}
