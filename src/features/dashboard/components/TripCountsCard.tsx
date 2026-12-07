import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { CountRow } from "../models/DashboardViews";

/** What became of the period's bookings, and the trips under way and upcoming now. */
export function TripCountsCard({ rows }: { rows: CountRow[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Trips</CardTitle>
        <CardDescription>Bookings with a pick-up day in this period; trips under way and upcoming as of now.</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="divide-y">
          {rows.map((row) => (
            <div key={row.id} className="flex items-center justify-between gap-4 py-2.5 text-sm first:pt-0 last:pb-0">
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd className="font-medium tabular-nums">{row.value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
