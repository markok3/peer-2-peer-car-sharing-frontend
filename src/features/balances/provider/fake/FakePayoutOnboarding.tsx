"use client";

import { FlaskConical } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { PayoutOnboardingProps } from "../payoutOnboardingContract";

/** Local development without a payout provider: one button stands in for the provider's form. */
export function FakePayoutOnboarding({ onExit }: PayoutOnboardingProps) {
  return (
    <Alert variant="info">
      <FlaskConical />
      <AlertTitle>Test payouts</AlertTitle>
      <AlertDescription className="flex flex-col items-start gap-3">
        <p>No payment provider is connected here, so no bank details are needed and no money moves.</p>
        <Button type="button" size="sm" onClick={onExit}>
          Finish test setup
        </Button>
      </AlertDescription>
    </Alert>
  );
}
