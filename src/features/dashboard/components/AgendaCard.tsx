import Link from "next/link";
import { ArrowDownToLine, ArrowUpFromLine, CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { CarThumbnail } from "@/features/booking";
import type { AgendaDay } from "../models/DashboardViews";

/** Pick-ups and returns today and in the next 7 days, grouped by day (overdue ones first). */
export function AgendaCard({ days }: { days: AgendaDay[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Today and the next 7 days</CardTitle>
        <CardDescription>Cars going out and coming back.</CardDescription>
        <CardAction>
          <Button asChild variant="ghost" size="sm">
            <Link href="/host/calendar">Calendar</Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {days.length === 0 ? (
          <Empty className="border border-dashed p-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CalendarDays />
              </EmptyMedia>
              <EmptyTitle>No pick-ups or returns this week</EmptyTitle>
              <EmptyDescription>Confirmed trips show up here a week before they start.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="flex flex-col gap-5">
            {days.map((group) => (
              <section key={group.key} className="flex flex-col gap-2">
                <h3
                  className={
                    group.key === "overdue" ? "text-label text-destructive" : "text-label text-muted-foreground"
                  }
                >
                  {group.label}
                </h3>
                <ItemGroup className="gap-2">
                  {group.entries.map((entry) => (
                    <Item key={entry.id} asChild variant="outline" size="sm">
                      <Link href={entry.href}>
                        <ItemMedia>
                          <CarThumbnail url={entry.thumbnailUrl} alt={entry.car} className="w-16" />
                        </ItemMedia>
                        <ItemContent>
                          <ItemTitle>{entry.car}</ItemTitle>
                          <ItemDescription>
                            {entry.renter ? `${entry.renter} · ` : ""}
                            {entry.dates}
                          </ItemDescription>
                        </ItemContent>
                        {entry.kind === "pick-up" ? (
                          <Badge variant={entry.overdue ? "warning-soft" : "info-soft"}>
                            <ArrowUpFromLine />
                            {entry.overdue ? "Not picked up" : "Pick-up"}
                          </Badge>
                        ) : (
                          <Badge variant={entry.overdue ? "warning-soft" : "primary-soft"}>
                            <ArrowDownToLine />
                            {entry.overdue ? "Not returned" : "Return"}
                          </Badge>
                        )}
                      </Link>
                    </Item>
                  ))}
                </ItemGroup>
              </section>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
