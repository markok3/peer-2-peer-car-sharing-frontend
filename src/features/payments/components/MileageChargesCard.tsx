"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatMoment, formatMoney } from "@/lib/format";
import { useMileageCharges } from "../hooks/useMileageCharges";
import type { MileageCharge } from "../models/MileageCharge";

const statusLabels: Record<MileageCharge["status"], string> = {
  DUE: "To pay",
  PAYING: "Processing",
  ACTION_REQUIRED: "Processing",
  PROCESSING: "Processing",
  PAID: "Paid",
  WAIVED: "Cancelled",
};

/**
 * Settings → Payments for renters: the receipts of what trips' extra kilometres cost (extra mileage v1), each linking
 * to its trip, where it is paid or disputed. Hidden while there are none.
 */
export function MileageChargesCard() {
  const charges = useMileageCharges();

  if (charges.length === 0) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Extra kilometres</CardTitle>
        <CardDescription>Kilometres over a trip&apos;s allowance, from the odometer photos. Open a trip to pay or dispute.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Trip</TableHead>
              <TableHead className="hidden sm:table-cell">Kilometres</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {charges.map((charge) => (
              <TableRow key={charge.bookingId}>
                <TableCell>
                  <Link href={`/trips/${charge.bookingId}`} className="font-medium hover:underline">
                    {charge.carName ?? "Trip"}
                  </Link>
                  <div className="text-sm text-muted-foreground">
                    {formatMoment(charge.paidAt ?? charge.openedAt)}
                  </div>
                </TableCell>
                <TableCell className="hidden text-muted-foreground tabular-nums sm:table-cell">
                  {charge.extraKm.toLocaleString("en-GB")} km × {formatMoney(charge.feePerKm.amount, charge.feePerKm.currency)}
                </TableCell>
                <TableCell>
                  <Badge variant={charge.status === "DUE" ? "destructive" : "secondary"}>
                    {charge.dispute?.status === "OPEN" ? "Disputed" : statusLabels[charge.status]}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="font-medium tabular-nums">{formatMoney(charge.owed.amount, charge.owed.currency)}</div>
                  {charge.refund && charge.refund.amount.amount > 0 && (
                    <div className="text-sm text-muted-foreground tabular-nums">
                      {formatMoney(charge.refund.amount.amount, charge.refund.amount.currency)} refunded
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
