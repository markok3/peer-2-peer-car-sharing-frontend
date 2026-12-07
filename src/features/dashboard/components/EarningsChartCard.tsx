"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { formatMoney, formatPrice } from "@/lib/format";
import type { ChartMonth } from "../models/DashboardViews";

// Owner earnings is always chart-1 (design-system/README.md, Charts).
const config = { value: { label: "Earned", color: "var(--chart-1)" } } satisfies ChartConfig;

/** What the host earned each month (their share after the platform fee and refunds), as bars. */
export function EarningsChartCard({ months, currency }: { months: ChartMonth[] | null; currency: string | null }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Earnings by month</CardTitle>
        <CardDescription>Your share after the platform fee and refunds, by the month of each pick-up.</CardDescription>
      </CardHeader>
      <CardContent>
        {!months || !currency ? (
          <p className="text-sm text-muted-foreground">Earnings show up here once payments are switched on.</p>
        ) : (
          <ChartContainer config={config} className="aspect-auto h-64 w-full">
            <BarChart data={months} margin={{ left: 4, right: 4 }} accessibilityLayer>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={56}
                tickFormatter={(value: number) => formatPrice(value, currency)}
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    labelFormatter={(_, payload) => payload?.[0]?.payload?.label ?? ""}
                    formatter={(value) => (
                      <span className="font-medium tabular-nums">{formatMoney(Number(value), currency)}</span>
                    )}
                  />
                }
              />
              <Bar dataKey="value" fill="var(--color-value)" radius={[6, 6, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
