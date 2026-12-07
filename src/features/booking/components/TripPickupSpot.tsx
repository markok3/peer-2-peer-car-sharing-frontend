import { Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PickupSpotMap } from "@/components/location/PickupSpotMap";
import { mapConfig } from "@/config/map";
import { directionsUrl } from "@/lib/maps/places";
import type { Booking } from "../models/Booking";

/**
 * The exact pick-up and return spot of a confirmed trip: the host's pin on a map, their instructions, and directions
 * in Google Maps. The map needs a Google Maps API key; the instructions and directions show without one.
 */
export function TripPickupSpot({ spot, label }: { spot: NonNullable<Booking["pickupSpot"]>; label: string }) {
  return (
    <div className="flex flex-col gap-3">
      {mapConfig.apiKey && <PickupSpotMap point={spot} label={label} />}
      {spot.instructions && (
        <div className="rounded-md bg-muted px-3 py-2">
          <p className="text-caption text-muted-foreground">How to find the car</p>
          <p className="whitespace-pre-line">{spot.instructions}</p>
        </div>
      )}
      <Button asChild variant="outline" size="sm" className="self-start">
        <a href={directionsUrl(spot)} target="_blank" rel="noopener noreferrer">
          <Navigation /> Directions
        </a>
      </Button>
    </div>
  );
}
