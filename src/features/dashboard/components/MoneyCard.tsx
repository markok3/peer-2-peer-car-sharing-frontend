import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { MoneySummary } from "../models/DashboardViews";

/** Pending and available balance, the latest payout and the payout account, linking to Settings → Payouts. */
export function MoneyCard({ money }: { money: MoneySummary | null }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Money</CardTitle>
        <CardDescription>Earnings are released 3 days after each trip ends.</CardDescription>
        <CardAction>
          <Button asChild variant="ghost" size="sm">
            <Link href="/host/settings/payouts">Payouts</Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {!money ? (
          <p className="text-sm text-muted-foreground">Your balance shows up here once payments are switched on.</p>
        ) : (
          <>
            {(money.pausedReason || money.owed) && (
              <Alert variant="warning">
                <AlertCircle />
                <AlertDescription>
                  {money.pausedReason
                    ? `Payouts are paused: ${money.pausedReason}.`
                    : `You owe ${money.owed}; we take it from your next earnings.`}
                </AlertDescription>
              </Alert>
            )}
            <dl className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-sm text-muted-foreground">Pending</dt>
                <dd className="text-price tabular-nums">{money.pending}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Available</dt>
                <dd className="text-price tabular-nums">{money.available}</dd>
              </div>
            </dl>
            <Separator />
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Latest payout</dt>
                <dd className="text-right tabular-nums">
                  {money.latestPayout
                    ? `${money.latestPayout.amount} · ${money.latestPayout.status}, ${money.latestPayout.date}`
                    : "None yet"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Paid out so far</dt>
                <dd className="tabular-nums">{money.paidOut}</dd>
              </div>
              {money.payoutAccount && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Payout account</dt>
                  <dd>
                    <Badge variant={money.payoutAccount.variant}>{money.payoutAccount.label}</Badge>
                  </dd>
                </div>
              )}
            </dl>
          </>
        )}
      </CardContent>
    </Card>
  );
}
