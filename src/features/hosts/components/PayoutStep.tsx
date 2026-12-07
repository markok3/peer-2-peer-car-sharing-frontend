"use client";

import { PayoutAccountSetup } from "@/features/balances";
import { WizardActions } from "@/components/wizard/WizardActions";
import { WizardStepHeader } from "@/components/wizard/WizardStepHeader";
import { usePayoutStep } from "../hooks/usePayoutStep";
import type { HostStepProps } from "../models/HostStepProps";

/**
 * Host step "Payout": the host sets up their payout account in the payment provider's embedded form (feature
 * `balances`). Continue unlocks once the account can receive money.
 */
export function PayoutStep({ eyebrow, onBack, onContinue }: HostStepProps) {
  const step = usePayoutStep(onContinue);
  return (
    <form className="space-y-8" noValidate onSubmit={step.onSubmit}>
      <WizardStepHeader
        eyebrow={eyebrow}
        title="How should we pay you?"
        description="We send what your trips earn to your bank account, 3 days after each trip."
      />
      <PayoutAccountSetup onReady={step.onReady} />
      <WizardActions
        onBack={onBack}
        continueLabel="Continue"
        busy={step.busy}
        disabled={!step.ready}
        disabledReason="Finish setting up payouts to continue."
      />
    </form>
  );
}
