"use client";

import { useEffect, useState } from "react";
// The "pure" entry loads Stripe's script only when a host opens the form, never during server rendering.
import { loadConnectAndInitialize, type StripeConnectInstance } from "@stripe/connect-js/pure";
import { useTheme } from "next-themes";
import { env } from "@/config/env";
import { unwrap } from "@/lib/api/apiResult";
import { startPayoutOnboarding } from "../../api/payoutAccountApi";
import { connectAppearance, connectFonts } from "./connectAppearance";

/**
 * Stripe's Connect instance for this page load, created in the browser only. Stripe asks for a session secret when
 * it starts and again when one expires; each comes straight from our backend and is never stored.
 */
export function useConnectInstance() {
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  // Created once, in the first render: these components only mount in the browser, after the host opens them.
  const [instance] = useState<StripeConnectInstance>(() =>
    loadConnectAndInitialize({
      publishableKey: env.stripePublishableKey,
      fetchClientSecret: async () => {
        // Stripe asks for the first secret while this component renders; calling a server action then updates the
        // router during render (React warns), so wait for the render to finish first.
        await Promise.resolve();
        return (await unwrap(startPayoutOnboarding())).clientToken;
      },
      appearance: connectAppearance(dark),
      fonts: connectFonts,
    }),
  );

  useEffect(() => {
    instance.update({ appearance: connectAppearance(dark) });
  }, [instance, dark]);

  return instance;
}
