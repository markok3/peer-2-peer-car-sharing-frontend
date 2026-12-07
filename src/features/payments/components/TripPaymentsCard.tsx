"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SettingsCardSkeleton } from "@/components/settings/SettingsCardSkeleton";
import { useTripPayments } from "../hooks/useTripPayments";
import { TripPaymentBadge } from "./TripPaymentBadge";

/**
 * Settings → Payments for renters: what each trip cost, refunds, and the card used. Hidden while the backend has no
 * Payments API (the card list says so already).
 */
export function TripPaymentsCard() {
  const history = useTripPayments();
  if (history.state === "idle" || history.state === "loading") {
    return <SettingsCardSkeleton rows={2} />;
  }
  if (history.state !== "ready") {
    return null;
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment history</CardTitle>
        <CardDescription>A hold is released if the host declines or doesn&apos;t answer.</CardDescription>
      </CardHeader>
      <CardContent>
        {history.payments.length === 0 ? (
          <p className="text-sm text-muted-foreground">Your trip payments will show up here.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Trip</TableHead>
                <TableHead className="hidden sm:table-cell">Card</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.payments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell>
                    <div className="font-medium">{payment.carName}</div>
                    <div className="text-sm text-muted-foreground">{payment.dates}</div>
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground sm:table-cell">{payment.cardLabel}</TableCell>
                  <TableCell>
                    <TripPaymentBadge status={payment.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="font-medium tabular-nums">{payment.total}</div>
                    {payment.refundedLabel && (
                      <div className="text-sm text-muted-foreground tabular-nums">{payment.refundedLabel}</div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
