"use client";

// The payment provider's card fields behind our own contract (cardFieldsContract.ts). Only the fake provider exists
// until the Payments backend is built (plan v1, phase 1). Phase 3 adds provider/stripe/ (Stripe Elements styled with
// the Appearance API from the Midnight Pink tokens) and switches these three exports on
// NEXT_PUBLIC_PAYMENTS_PROVIDER. Nothing outside provider/ changes.
export {
  FakeCardFields as CardFields,
  FakeCardFieldsProvider as CardFieldsProvider,
  useFakeCardFields as useCardFields,
} from "./fake/FakeCardFields";
export type { CardFieldsHandle, CardSetupOutcome } from "./cardFieldsContract";
