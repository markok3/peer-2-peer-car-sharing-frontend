import { Navigation } from "lucide-react";
import { PickupSpotMap } from "@/components/location/PickupSpotMap";
import { Button } from "@/components/ui/button";
import { mapConfig } from "@/config/map";
import { directionsUrl } from "@/lib/maps/places";
import { airportHandoverLabels, type BookingDelivery } from "../models/Delivery";

/**
 * Delivery v1 on the trip page: where the host brings the car and collects it (the renter's address with its pin, or
 * the airport with the handover and the host's instructions), on a map, with directions. Both sides see it.
 */
export function TripDeliverySpot({ delivery, side }: { delivery: BookingDelivery; side: "renter" | "host" }) {
  const airport = delivery.type === "AIRPORT";
  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="font-medium">{airport ? "Airport handover and return" : "Delivery and return"}</p>
        <p className="text-muted-foreground">
          {delivery.address}
          {airport && delivery.handover && ` · ${airportHandoverLabels[delivery.handover]}`}
          {!airport && delivery.distanceKm !== null && side === "host" && ` · ${delivery.distanceKm} km from the car`}
        </p>
      </div>
      {mapConfig.apiKey && (
        <PickupSpotMap point={delivery} label={airport ? `Airport: ${delivery.address}` : `Delivery: ${delivery.address}`} />
      )}
      {delivery.instructions && (
        <div className="rounded-md bg-muted px-3 py-2">
          <p className="text-caption text-muted-foreground">
            {side === "host" ? "Your instructions for the renter" : "How to find the car"}
          </p>
          <p className="whitespace-pre-line">{delivery.instructions}</p>
        </div>
      )}
      {airport && !delivery.instructions && side === "renter" && (
        <p className="text-muted-foreground">The host&apos;s instructions show here once the trip is confirmed.</p>
      )}
      <Button asChild variant="outline" size="sm" className="self-start">
        <a href={directionsUrl(delivery)} target="_blank" rel="noopener noreferrer">
          <Navigation /> Directions
        </a>
      </Button>
    </div>
  );
}
