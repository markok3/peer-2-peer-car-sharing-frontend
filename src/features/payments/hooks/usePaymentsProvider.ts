"use client";

import { useEffect, useState } from "react";
import { env } from "@/config/env";
import { getPaymentsConfig } from "../api/paymentsApi";

export type PaymentsProviderName = "loading" | "fake" | "stripe";

/**
 * Which card fields to show: Stripe's only when the backend's payment gateway is Stripe and this app has Stripe's
 * publishable key; the fake fields otherwise (local development without keys). Asked once per mount.
 */
export function usePaymentsProvider(): PaymentsProviderName {
  const [provider, setProvider] = useState<PaymentsProviderName>(env.stripePublishableKey ? "loading" : "fake");

  useEffect(() => {
    if (!env.stripePublishableKey) return;
    let active = true;
    getPaymentsConfig().then((result) => {
      if (active) setProvider(result.ok && result.data.provider === "stripe" ? "stripe" : "fake");
    });
    return () => {
      active = false;
    };
  }, []);

  return provider;
}
