"use client";

import { AlertCircle, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { SettingsCardSkeleton } from "@/components/settings/SettingsCardSkeleton";
import { usePayoutAccount } from "../hooks/usePayoutAccount";
import type { PayoutAccountStatus } from "../models/PayoutAccount";
import { PayoutDeposits, PayoutOnboarding } from "../provider/PayoutOnboarding";

const STATUS: Record<
  PayoutAccountStatus,
  { badge: string; variant: React.ComponentProps<typeof Badge>["variant"]; text: string; action: string }
> = {
  NOT_STARTED: {
    badge: "Not set up",
    variant: "warning-soft",
    text: "Tell our payment provider where to send your earnings. It asks for your bank account and checks who you are; we never see those details.",
    action: "Set up payouts",
  },
  ONBOARDING: {
    badge: "Not finished",
    variant: "warning-soft",
    text: "Finish the payment provider's form so we can send you your earnings.",
    action: "Continue setup",
  },
  READY: {
    badge: "Ready",
    variant: "success-soft",
    text: "Your earnings are sent to this account 3 days after each trip; the payment provider then pays them into your bank.",
    action: "Update details",
  },
  RESTRICTED: {
    badge: "Needs attention",
    variant: "destructive-soft",
    text: "Our payment provider needs more information before it can pay you again. Your earnings are safe and wait here.",
    action: "Update details",
  },
};

/** Right after the host closes the provider's form, while the provider checks what they sent. */
const CHECKING = {
  badge: "Checking",
  variant: "info-soft",
  text: "Our payment provider is checking the details you sent. This usually takes under a minute.",
  action: "Continue setup",
} satisfies (typeof STATUS)[PayoutAccountStatus];

type PayoutAccountSetupProps = {
  /** Runs once the account can receive money (after the provider's form closes). */
  onReady?: () => void;
  /** Also show the provider's view of money on its way to the bank (Settings → Payouts). */
  showDeposits?: boolean;
};

/** The host's payout account: its state, and the payment provider's own onboarding form when the host opens it. */
export function PayoutAccountSetup({ onReady, showDeposits = false }: PayoutAccountSetupProps) {
  const payout = usePayoutAccount(onReady);

  if (!payout.account) {
    if (payout.state === "error" || payout.state === "unavailable") {
      return (
        <Alert variant="error">
          <AlertCircle />
          <AlertTitle>Your payout account could not be loaded</AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-3">
            {payout.error ?? "Please try again later."}
            <Button type="button" size="sm" variant="outline" onClick={payout.reload}>
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      );
    }
    return <SettingsCardSkeleton rows={2} />;
  }

  const status = payout.checking ? CHECKING : STATUS[payout.account.status];
  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Payout account</CardTitle>
          <CardDescription>{status.text}</CardDescription>
          <CardAction>
            <Badge variant={status.variant}>{status.badge}</Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {payout.account.status === "RESTRICTED" && payout.account.requirementsDue > 0 && (
            <Alert variant="warning">
              <AlertCircle />
              <AlertTitle>
                {payout.account.requirementsDue === 1
                  ? "1 thing is missing"
                  : `${payout.account.requirementsDue} things are missing`}
              </AlertTitle>
              <AlertDescription>Open the form below to see what the payment provider needs.</AlertDescription>
            </Alert>
          )}
          {payout.error && (
            <Alert variant="error">
              <AlertCircle />
              <AlertDescription>{payout.error}</AlertDescription>
            </Alert>
          )}
          {payout.onboarding ? (
            <PayoutOnboarding provider={payout.account.provider} onExit={payout.finish} />
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant={payout.ready ? "outline" : "default"}
                onClick={payout.start}
                disabled={payout.busy}
              >
                {payout.busy && <Spinner />}
                {status.action}
              </Button>
              {payout.checking ? (
                <p role="status" className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Spinner />
                  Checking with our payment provider…
                </p>
              ) : (
                <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <ShieldCheck className="size-4" />
                  Bank and identity details go straight to our payment provider.
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
      {showDeposits && payout.ready && !payout.onboarding && <PayoutDeposits provider={payout.account.provider} />}
    </div>
  );
}
