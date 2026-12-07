"use client";

import { AlertCircle, Wallet } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SettingsCardSkeleton } from "@/components/settings/SettingsCardSkeleton";
import { useHostBalance } from "../hooks/useHostBalance";
import type { HostEarningStatus } from "../models/HostEarning";

const STATUS_VARIANT: Record<HostEarningStatus, React.ComponentProps<typeof Badge>["variant"]> = {
  PENDING_TRIP: "neutral-soft",
  IN_DISPUTE_WINDOW: "info-soft",
  AVAILABLE: "success-soft",
  PAID_OUT: "primary-soft",
  REVERSED: "destructive-soft",
};

/** Settings → Payouts for hosts: the balance at a glance and what each trip earned after the platform fee. */
export function HostEarningsOverview() {
  const balance = useHostBalance();

  if (balance.state === "idle" || balance.state === "loading") {
    return <SettingsCardSkeleton rows={3} />;
  }
  if (balance.state === "unavailable" || balance.state === "error") {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Wallet />
          </EmptyMedia>
          <EmptyTitle>
            {balance.state === "unavailable" ? "Earnings aren't switched on yet" : "Your earnings could not be loaded"}
          </EmptyTitle>
          <EmptyDescription>
            {balance.state === "unavailable"
              ? "Once payments go live, what each trip earns you shows up here."
              : (balance.error ?? "Please try again later.")}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {balance.owed && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>You owe {balance.owed}</AlertTitle>
          <AlertDescription>
            A trip was refunded after we paid you for it. We take it from your next earnings.
          </AlertDescription>
        </Alert>
      )}
      {balance.pause && (
        <Alert variant="warning">
          <AlertCircle />
          <AlertTitle>Payouts are paused</AlertTitle>
          <AlertDescription>
            {balance.pause.held
              ? `${balance.pause.reason}, so payouts wait until the bank decides (${balance.pause.held} is disputed). You keep what you earned from that trip either way, and your other earnings keep adding up.`
              : `${balance.pause.reason}. Your earnings are safe and keep adding up.`}
          </AlertDescription>
        </Alert>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        {balance.tiles.map((tile) => (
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
          <CardTitle>Earnings</CardTitle>
          <CardDescription>
            What each trip earned you after the platform fee. Earnings become available 3 days after the trip ends.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {balance.earnings.length === 0 ? (
            <p className="text-sm text-muted-foreground">Your first earning shows up here once a renter pays for a trip.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Trip</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden text-right md:table-cell">Price</TableHead>
                  <TableHead className="hidden text-right md:table-cell">Fee</TableHead>
                  <TableHead className="text-right">You earn</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {balance.earnings.map((earning) => (
                  <TableRow key={earning.id}>
                    <TableCell>
                      <div className="font-medium">{earning.car}</div>
                      <div className="text-sm text-muted-foreground">{earning.dates}</div>
                      {earning.refundedLabel && (
                        <div className="text-sm text-muted-foreground">{earning.refundedLabel}</div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={earning.underDispute ? "warning-soft" : STATUS_VARIANT[earning.status]}>
                        {earning.statusLabel}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden text-right tabular-nums md:table-cell">{earning.price}</TableCell>
                    <TableCell className="hidden text-right text-muted-foreground tabular-nums md:table-cell">
                      {earning.feeLabel}
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">{earning.earned}</TableCell>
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
