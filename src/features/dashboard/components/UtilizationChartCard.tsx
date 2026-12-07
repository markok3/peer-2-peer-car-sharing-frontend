"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import type { UtilizationMonth } from "../models/DashboardViews";

const config = { value: { label: "Utilization", color: "var(--chart-2)" } } satisfies ChartConfig;

/** How full the host's cars were each month: booked days ÷ bookable days. */
export function UtilizationChartCard({ months }: { months: UtilizationMonth[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Utilization by month</CardTitle>
        <CardDescription>Booked days out of the days your cars could be booked (blocked days left out).</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-64 w-full">
          <BarChart data={months} margin={{ left: 4, right: 4 }} accessibilityLayer>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={44}
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tickFormatter={(value: number) => `${value}%`}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.label ?? ""}
                  formatter={(value, _name, item) => {
                    const month = item.payload as UtilizationMonth;
                    return (
                      <span className="tabular-nums">
                        <span className="font-medium">{value}%</span>
                        <span className="text-muted-foreground">
                          {" "}
                          · {month.bookedDays} of {month.bookableDays} days
                        </span>
                      </span>
                    );
                  }}
                />
              }
            />
            <Bar dataKey="value" fill="var(--color-value)" radius={[6, 6, 0, 0]} maxBarSize={48} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
