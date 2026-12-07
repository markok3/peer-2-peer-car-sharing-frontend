import Link from "next/link";
import { Car, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { CarThumbnail } from "@/features/booking";
import { ListingStatusBadge } from "@/features/listing";
import type { DashboardCar } from "../models/DashboardViews";

/** The host's cars with their status, next trip and open damage; each opens its calendar (or its setup). */
export function DashboardCarsCard({ cars }: { cars: DashboardCar[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Your cars</CardTitle>
        <CardDescription>Status, next trip and open damage.</CardDescription>
        <CardAction>
          <Button asChild variant="ghost" size="sm">
            <Link href="/host/vehicles">My cars</Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {cars.length === 0 ? (
          <Empty className="border border-dashed p-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Car />
              </EmptyMedia>
              <EmptyTitle>No cars listed yet</EmptyTitle>
              <EmptyDescription>
                List your first car in a few minutes. You can stop any time and continue where you left off.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button asChild>
                <Link href="/host/vehicles/new">List a car</Link>
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <ItemGroup className="gap-2">
            {cars.map((car) => (
              <Item key={car.id} asChild variant="outline" size="sm">
                <Link href={car.href}>
                  <ItemMedia>
                    <CarThumbnail url={car.thumbnailUrl} alt={car.name} className="w-16" />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{car.name}</ItemTitle>
                    <ItemDescription>{car.nextTrip ?? "No trips booked"}</ItemDescription>
                  </ItemContent>
                  <ItemActions className="flex-wrap justify-end">
                    {car.openDamage > 0 && (
                      <Badge variant="warning-soft">
                        <Wrench />
                        {car.openDamage}
                      </Badge>
                    )}
                    <ListingStatusBadge status={car.status} />
                  </ItemActions>
                </Link>
              </Item>
            ))}
          </ItemGroup>
        )}
      </CardContent>
    </Card>
  );
}
