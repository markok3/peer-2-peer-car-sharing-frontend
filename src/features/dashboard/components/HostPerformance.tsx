"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { PERFORMANCE_PERIODS, useHostPerformance } from "../hooks/useHostPerformance";
import { CarPerformanceTable } from "./CarPerformanceTable";
import { PerformanceSkeleton } from "./DashboardSkeletons";
import { EarningsChartCard } from "./EarningsChartCard";
import { RatingsPlaceholderCard } from "./RatingsPlaceholderCard";
import { ReliabilityCard } from "./ReliabilityCard";
import { StatTiles } from "./StatTiles";
import { TripCountsCard } from "./TripCountsCard";
import { UtilizationChartCard } from "./UtilizationChartCard";

/**
 * The host's Performance tab (/host/performance): how the business went over the last 3, 6 or 12 months. Earnings
 * and utilization by month, reliability over the last 365 days, trips, each car, and ratings once reviews exist.
 */
export function HostPerformance() {
  const performance = useHostPerformance();
  const view = performance.view;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-h2">Performance</h1>
          <p className="text-muted-foreground">How your car sharing went, month by month. This month counts to today.</p>
        </div>
        <ToggleGroup
          type="single"
          variant="outline"
          value={String(performance.months)}
          onValueChange={performance.pick}
          aria-label="Period"
        >
          {PERFORMANCE_PERIODS.map((period) => (
            <ToggleGroupItem key={period.months} value={String(period.months)} className="px-3">
              {period.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      {performance.failed ? (
        <Alert variant="error">
          <AlertDescription className="flex flex-col items-start gap-2">
            <span>{performance.errorMessage ?? "We couldn't load your performance."}</span>
            <Button variant="outline" size="sm" onClick={performance.retry}>
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      ) : performance.loading || !view ? (
        <PerformanceSkeleton />
      ) : (
        <>
          <StatTiles tiles={view.tiles} />
          <div className="grid gap-6 lg:grid-cols-2">
            <EarningsChartCard months={view.earningsChart} currency={view.currency} />
            <UtilizationChartCard months={view.utilizationChart} />
          </div>
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <ReliabilityCard rows={view.reliability} since={view.reliabilitySince} />
            <div className="flex flex-col gap-6">
              <TripCountsCard rows={view.trips} />
              <RatingsPlaceholderCard />
            </div>
          </div>
          <CarPerformanceTable cars={view.cars} />
        </>
      )}
    </div>
  );
}
