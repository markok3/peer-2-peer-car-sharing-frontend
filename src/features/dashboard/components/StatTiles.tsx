import Link from "next/link";
import { TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { StatTile } from "../models/DashboardViews";

/** A row of headline numbers (four on large screens, two on tablets, one on phones). */
export function StatTiles({ tiles }: { tiles: StatTile[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {tiles.map((tile) => {
        const card = (
          <Card className={cn("h-full gap-2", tile.href && "transition-colors hover:bg-accent/40")}>
            <CardHeader>
              <CardDescription>{tile.label}</CardDescription>
              <CardTitle className="text-h3 tabular-nums">{tile.value}</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-1.5 text-sm text-muted-foreground">
              {tile.trend === "up" && <TrendingUp className="size-4 shrink-0 text-success" aria-hidden />}
              {tile.trend === "down" && <TrendingDown className="size-4 shrink-0 text-destructive" aria-hidden />}
              <span>{tile.hint}</span>
            </CardContent>
          </Card>
        );
        return tile.href ? (
          <Link key={tile.id} href={tile.href} className="rounded-xl focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none">
            {card}
          </Link>
        ) : (
          <div key={tile.id}>{card}</div>
        );
      })}
    </div>
  );
}
