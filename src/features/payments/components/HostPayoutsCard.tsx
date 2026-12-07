"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SettingsCardSkeleton } from "@/components/settings/SettingsCardSkeleton";
import { useHostPayouts } from "../hooks/useHostPayouts";
import type { HostPayoutStatus } from "../models/HostPayout";
import { PaymentsUnavailable } from "./PaymentsUnavailable";

const STATUS: Record<HostPayoutStatus, { label: string; variant: React.ComponentProps<typeof Badge>["variant"] }> = {
  CREATED: { label: "Scheduled", variant: "secondary" },
  SENT: { label: "On the way", variant: "info" },
  PAID: { label: "Paid", variant: "success" },
  FAILED: { label: "Failed", variant: "destructive" },
};

/** Settings → Payouts for hosts: earnings at a glance and the payouts sent to their bank. */
export function HostPayoutsCard() {
  const payouts = useHostPayouts();

  if (payouts.state === "idle" || payouts.state === "loading") {
    return <SettingsCardSkeleton rows={3} />;
  }
  if (payouts.state === "unavailable" || payouts.state === "error") {
    return (
      <PaymentsUnavailable
        title={payouts.state === "unavailable" ? "Payouts aren't switched on yet" : "Your payouts could not be loaded"}
        description={
          payouts.state === "unavailable"
            ? "Once payments go live, your earnings and every payout to your bank show up here."
            : (payouts.error ?? "Please try again later.")
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {payouts.tiles.map((tile) => (
          <Card key={tile.label} className="gap-2">
            <CardHeader>
              <CardDescription>{tile.label}</CardDescription>
              <CardTitle className="text-h3 tabular-nums">{tile.value}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{tile.hint}</CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Payouts</CardTitle>
          <CardDescription>We pay your earnings three days after each trip ends.</CardDescription>
        </CardHeader>
        <CardContent>
          {payouts.payouts.length === 0 ? (
            <p className="text-sm text-muted-foreground">Your first payout follows your first finished trip.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead className="hidden sm:table-cell">Trips</TableHead>
                  <TableHead className="hidden sm:table-cell">Bank account</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payouts.payouts.map((payout) => (
                  <TableRow key={payout.id}>
                    <TableCell>{payout.date}</TableCell>
                    <TableCell className="hidden sm:table-cell">{payout.trips}</TableCell>
                    <TableCell className="hidden text-muted-foreground sm:table-cell">•••• {payout.bankLast4}</TableCell>
                    <TableCell>
                      <Badge variant={STATUS[payout.status].variant}>{STATUS[payout.status].label}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">{payout.total}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
