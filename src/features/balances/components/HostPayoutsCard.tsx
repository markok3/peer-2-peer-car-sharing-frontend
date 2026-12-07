"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAppSelector } from "@/store/hooks";
import type { PayoutStatus } from "../models/Payout";
import { selectBalancesState, selectPayoutViews } from "../store/balancesSelectors";

const VARIANT: Record<PayoutStatus, React.ComponentProps<typeof Badge>["variant"]> = {
  REQUESTED: "info-soft",
  SENT: "success-soft",
  FAILED: "warning-soft",
  OFFSET: "neutral-soft",
};

/** Settings → Payouts: each trip's earning sent to the host's payout account (loaded with the earnings). */
export function HostPayoutsCard() {
  const state = useAppSelector(selectBalancesState);
  const payouts = useAppSelector(selectPayoutViews);
  if (state !== "ready") {
    return null;
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle>Payouts</CardTitle>
        <CardDescription>Earnings we sent to your payout account. We send them every morning once they are available.</CardDescription>
      </CardHeader>
      <CardContent>
        {payouts.length === 0 ? (
          <p className="text-sm text-muted-foreground">Your first payout follows your first finished trip.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Trip</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payouts.map((payout) => (
                <TableRow key={payout.id}>
                  <TableCell>{payout.date}</TableCell>
                  <TableCell>
                    <div className="font-medium">{payout.car}</div>
                    <div className="text-sm text-muted-foreground">{payout.dates}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={VARIANT[payout.status]}>{payout.statusLabel}</Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{payout.total}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
