"use client";

import { createContext, useContext } from "react";
import type { HostOnboarding } from "../models/HostOnboarding";

const HostOnboardingContext = createContext<HostOnboarding | null>(null);

/** Hands the host's onboarding (from the page) to the wizard's steps. */
export const HostOnboardingProvider = HostOnboardingContext.Provider;

/** The host's onboarding, as the page handed it to `ListingWizard`. */
export function useHostOnboarding(): HostOnboarding {
  const host = useContext(HostOnboardingContext);
  if (!host) throw new Error("useHostOnboarding is used outside ListingWizard");
  return host;
}
