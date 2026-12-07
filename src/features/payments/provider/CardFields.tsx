"use client";

import { useContext } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { usePaymentsProvider } from "../hooks/usePaymentsProvider";
import { CardFieldsContext } from "./cardFieldsContext";
import type { CardFieldsHandle } from "./cardFieldsContract";
import { FakeCardFieldsProvider } from "./fake/FakeCardFields";
import { StripeCardFieldsProvider } from "./stripe/StripeCardFields";

/**
 * The payment provider's card fields behind our own contract (cardFieldsContract.ts). Stripe when the backend says
 * its gateway is Stripe and the publishable key is set (NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY), the fake provider
 * otherwise. Nothing outside provider/ knows which one runs.
 */
export function CardFieldsProvider({ children }: { children: React.ReactNode }) {
  const provider = usePaymentsProvider();
  if (provider === "stripe") return <StripeCardFieldsProvider>{children}</StripeCardFieldsProvider>;
  return <FakeCardFieldsProvider loading={provider === "loading"}>{children}</FakeCardFieldsProvider>;
}

export function useCardFields(): CardFieldsHandle {
  const context = useContext(CardFieldsContext);
  if (!context) throw new Error("useCardFields must be used inside <CardFieldsProvider>");
  return context.handle;
}

export function CardFields({ disabled }: { disabled?: boolean }) {
  const context = useContext(CardFieldsContext);
  if (!context) return <Skeleton className="h-32 w-full" />;
  const { Fields } = context;
  return <Fields disabled={disabled} />;
}

export type { CardFieldsHandle, CardSetupOutcome } from "./cardFieldsContract";
