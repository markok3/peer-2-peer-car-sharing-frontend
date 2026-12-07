import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { ReliabilityRow } from "../models/DashboardViews";

/** Acceptance, response and cancellation over the last 365 days, each against a goal. */
export function ReliabilityCard({ rows, since }: { rows: ReliabilityRow[]; since: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Reliability</CardTitle>
        <CardDescription>
          Since {since} (the last 365 days). Renters trust hosts who answer quickly and keep their bookings.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {rows.map((row) => (
          <div key={row.id} className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-label">{row.label}</span>
              <span className="text-h4 tabular-nums">{row.value}</span>
            </div>
            {row.progress !== null && (
              <Progress value={row.progress} aria-label={`${row.label}: ${row.value}`} />
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
              <span>{row.hint}</span>
              <span className="flex items-center gap-2">
                {row.goal}
                {row.onTrack !== null && (
                  <Badge variant={row.onTrack ? "success-soft" : "warning-soft"}>
                    {row.onTrack ? "On track" : "Below goal"}
                  </Badge>
                )}
              </span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
