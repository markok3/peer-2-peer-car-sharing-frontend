"use client";

import { Camera } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { stageNames } from "../models/inspectionGuide";
import type { TripInspection } from "../models/TripInspection";
import { InspectionDetails } from "./InspectionDetails";

type TripInspectionsCardProps = {
  checkIn: TripInspection | null;
  checkOut: TripInspection | null;
  side: "renter" | "host";
};

/**
 * The trip's check-in and check-out on its trip page: photos, odometer, fuel and damage, for the renter and the host.
 * Shows nothing until the renter has opened one.
 */
export function TripInspectionsCard({ checkIn, checkOut, side }: TripInspectionsCardProps) {
  const inspections = [checkIn, checkOut].filter((inspection): inspection is TripInspection => inspection !== null);
  if (inspections.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Camera className="size-5" /> Car condition
        </CardTitle>
        <CardDescription>
          {side === "host"
            ? "The renter's photos and readings at pick-up and return."
            : "Your photos and readings at pick-up and return. The host sees them too."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue={inspections[inspections.length - 1].stage}>
          <TabsList className="w-full">
            {inspections.map((inspection) => (
              <TabsTrigger key={inspection.stage} value={inspection.stage}>
                {stageNames[inspection.stage].title}
                {inspection.status !== "COMPLETED" && (
                  <Badge variant="warning-soft" className="ml-1">
                    In progress
                  </Badge>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
          {inspections.map((inspection) => (
            <TabsContent key={inspection.stage} value={inspection.stage} className="pt-4">
              <InspectionDetails inspection={inspection} />
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}
