import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CarThumbnail } from "@/features/booking";
import type { CarPerformanceRow } from "../models/DashboardViews";

/** Each car over the period: trips, booked days, utilization, average daily rate and earnings. */
export function CarPerformanceTable({ cars }: { cars: CarPerformanceRow[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>By car</CardTitle>
        <CardDescription>Which cars are booked most and earn the most in this period.</CardDescription>
      </CardHeader>
      <CardContent>
        {cars.length === 0 ? (
          <p className="text-sm text-muted-foreground">Your cars show up here once one is listed.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Car</TableHead>
                <TableHead className="text-right">Trips</TableHead>
                <TableHead className="hidden text-right md:table-cell">Booked days</TableHead>
                <TableHead className="text-right">Utilization</TableHead>
                <TableHead className="hidden text-right md:table-cell">Avg. daily rate</TableHead>
                <TableHead className="text-right">Earned</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cars.map((car) => (
                <TableRow key={car.listingId}>
                  <TableCell>
                    <Link
                      href={`/host/calendar?car=${car.listingId}`}
                      className="flex items-center gap-3 font-medium hover:underline"
                    >
                      <CarThumbnail url={car.thumbnailUrl} alt={car.name} className="hidden w-14 sm:block" />
                      <span className="flex flex-col gap-1">
                        {car.name}
                        {!car.bookable && (
                          <Badge variant="neutral-soft" className="w-fit">
                            Not bookable now
                          </Badge>
                        )}
                      </span>
                    </Link>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{car.trips}</TableCell>
                  <TableCell className="hidden text-right tabular-nums md:table-cell">{car.bookedDays}</TableCell>
                  <TableCell className="text-right tabular-nums">{car.utilization}</TableCell>
                  <TableCell className="hidden text-right tabular-nums md:table-cell">{car.averageDailyRate}</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{car.earned}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
