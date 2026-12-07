"use client";

import { ConnectAccountOnboarding, ConnectComponentsProvider, ConnectNotificationBanner } from "@stripe/react-connect-js";
import type { PayoutOnboardingProps } from "../payoutOnboardingContract";
import { useConnectInstance } from "./useConnectInstance";

/** Stripe's embedded onboarding (and what Stripe still needs, as a banner), in the Midnight Pink appearance. */
export function StripePayoutOnboarding({ onExit }: PayoutOnboardingProps) {
  const instance = useConnectInstance();
  return (
    <ConnectComponentsProvider connectInstance={instance}>
      <div className="flex flex-col gap-4">
        <ConnectNotificationBanner />
        <ConnectAccountOnboarding onExit={onExit} />
      </div>
    </ConnectComponentsProvider>
  );
}
