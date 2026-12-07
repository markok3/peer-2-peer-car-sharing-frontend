"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useHostDashboard } from "../hooks/useHostDashboard";
import { AgendaCard } from "./AgendaCard";
import { AttentionCard } from "./AttentionCard";
import { DashboardCarsCard } from "./DashboardCarsCard";
import { DashboardSkeleton } from "./DashboardSkeletons";
import { MoneyCard } from "./MoneyCard";
import { StatTiles } from "./StatTiles";

/**
 * The host portal's home (/host): what needs doing now. Headline numbers, then what needs the host's attention and
 * the week's pick-ups and returns, with money and cars beside them. How the business goes over time is on
 * Performance.
 */
export function HostDashboard() {
  const dashboard = useHostDashboard();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-h2">Dashboard</h1>
        <p className="text-muted-foreground">What needs doing today, and what&apos;s coming up this week.</p>
      </div>
      {dashboard.failed ? (
        <Alert variant="error">
          <AlertDescription className="flex flex-col items-start gap-2">
            <span>{dashboard.errorMessage ?? "We couldn't load your dashboard."}</span>
            <Button variant="outline" size="sm" onClick={dashboard.retry}>
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      ) : dashboard.loading ? (
        <DashboardSkeleton />
      ) : (
        <>
          <StatTiles tiles={dashboard.headline} />
          <div className="grid items-start gap-6 lg:grid-cols-3">
            <div className="flex flex-col gap-6 lg:col-span-2">
              <AttentionCard items={dashboard.attention} />
              <AgendaCard days={dashboard.agenda} />
            </div>
            <div className="flex flex-col gap-6">
              <MoneyCard money={dashboard.money} />
              <DashboardCarsCard cars={dashboard.cars} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
