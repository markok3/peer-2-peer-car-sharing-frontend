import Link from "next/link";
import {
  Car,
  CircleCheck,
  CirclePause,
  Hourglass,
  MessagesSquare,
  Undo2,
  ShieldAlert,
  UserRoundCog,
  Wallet,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { cn } from "@/lib/utils";
import type { AttentionItem, AttentionKind } from "../models/DashboardViews";

const ICONS: Record<AttentionKind, React.ComponentType<{ className?: string }>> = {
  requests: Hourglass,
  "early-return": Undo2,
  messages: MessagesSquare,
  setup: UserRoundCog,
  payouts: Wallet,
  "paused-payouts": ShieldAlert,
  listing: Car,
  paused: CirclePause,
  removed: ShieldAlert,
  damage: Wrench,
};

/** What the host should act on, most urgent first; "You're all caught up" when nothing is waiting. */
export function AttentionCard({ items }: { items: AttentionItem[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Needs your attention</CardTitle>
        <CardDescription>Requests, messages and anything that keeps renters from booking.</CardDescription>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <Empty className="border border-dashed p-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CircleCheck />
              </EmptyMedia>
              <EmptyTitle>You&apos;re all caught up</EmptyTitle>
              <EmptyDescription>New requests and messages show up here.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ItemGroup className="gap-2">
            {items.map((item) => {
              const Icon = ICONS[item.kind];
              return (
                <Item key={item.id} variant="outline" size="sm">
                  <ItemMedia
                    variant="icon"
                    className={cn(item.urgent && "border-warning-soft bg-warning-soft text-warning-soft-foreground")}
                  >
                    <Icon />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{item.title}</ItemTitle>
                    <ItemDescription className="line-clamp-none">{item.description}</ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <Button asChild size="sm" variant={item.urgent ? "default" : "outline"}>
                      <Link href={item.href}>{item.action}</Link>
                    </Button>
                  </ItemActions>
                </Item>
              );
            })}
          </ItemGroup>
        )}
      </CardContent>
    </Card>
  );
}
