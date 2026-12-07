"use client";

import { ConnectComponentsProvider, ConnectNotificationBanner, ConnectPayouts } from "@stripe/react-connect-js";
import { useConnectInstance } from "./useConnectInstance";

/** Stripe's embedded view of the host's Stripe balance and bank deposits (Stripe pays the bank on its schedule). */
export function StripePayoutDeposits() {
  const instance = useConnectInstance();
  return (
    <ConnectComponentsProvider connectInstance={instance}>
      <div className="flex flex-col gap-4">
        <ConnectNotificationBanner />
        <ConnectPayouts />
      </div>
    </ConnectComponentsProvider>
  );
}
