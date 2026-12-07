"use client";

import { AdvancedMarker, Map as GoogleMap } from "@vis.gl/react-google-maps";
import { MapPin, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { mapConfig } from "@/config/map";
import { useMapColorScheme } from "@/hooks/useMapColorScheme";
import { useMapZoom } from "@/hooks/useMapZoom";
import type { LatLng } from "@/lib/geo";
import { cn } from "@/lib/utils";
import { MapsProvider } from "./MapsProvider";

const SPOT_ZOOM = 16;

type PickupSpotMapProps = {
  point: LatLng;
  /** Read by screen readers and shown on the pin's tooltip. */
  label: string;
  className?: string;
};

/**
 * The exact pick-up spot of a confirmed trip: a pin on a small map. Needs a Google Maps API key; callers show it only
 * when `mapConfig.apiKey` is set.
 */
export function PickupSpotMap(props: PickupSpotMapProps) {
  return (
    <MapsProvider>
      <SpotMap {...props} />
    </MapsProvider>
  );
}

function SpotMap({ point, label, className }: PickupSpotMapProps) {
  const colorScheme = useMapColorScheme();
  const zoom = useMapZoom(SPOT_ZOOM);
  const position = { lat: point.latitude, lng: point.longitude };

  return (
    <div className={cn("relative isolate h-56 overflow-hidden rounded-lg border bg-muted", className)} role="region" aria-label={label}>
      <GoogleMap
        key={colorScheme}
        mapId={mapConfig.mapId}
        colorScheme={colorScheme}
        defaultCenter={position}
        defaultZoom={SPOT_ZOOM}
        disableDefaultUI
        clickableIcons={false}
        gestureHandling="cooperative"
        onZoomChanged={(event) => zoom.onZoomChanged(event.detail.zoom)}
        className="h-full w-full"
      >
        <AdvancedMarker position={position} title={label} anchorLeft="-50%" anchorTop="-100%">
          <MapPin aria-hidden className="size-9 fill-primary stroke-background drop-shadow-md" strokeWidth={1.5} />
        </AdvancedMarker>
      </GoogleMap>
      <div className="absolute top-3 right-3 flex flex-col overflow-hidden rounded-md shadow-sm">
        <Button variant="overlay" size="icon" className="rounded-none shadow-none" aria-label="Zoom in" onClick={zoom.zoomIn}>
          <Plus />
        </Button>
        <Button variant="overlay" size="icon" className="rounded-none border-t shadow-none" aria-label="Zoom out" onClick={zoom.zoomOut}>
          <Minus />
        </Button>
      </div>
    </div>
  );
}
