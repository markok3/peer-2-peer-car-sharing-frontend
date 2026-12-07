"use client";

import { AdvancedMarker, Map as GoogleMap } from "@vis.gl/react-google-maps";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { mapConfig } from "@/config/map";
import { useMapColorScheme } from "@/hooks/useMapColorScheme";
import { useMapZoom } from "@/hooks/useMapZoom";
import type { LatLng } from "@/lib/geo";
import { metersPerPixel } from "@/lib/maps/places";
import { cn } from "@/lib/utils";
import { MapsProvider } from "./MapsProvider";

const AREA_ZOOM = 14;

type ApproximateAreaMapProps = {
  center: LatLng;
  radiusMeters: number;
  /** Read by screen readers, e.g. "Approximate area in Skopje". */
  label: string;
  className?: string;
};

/**
 * The area a car is picked up in, as anyone sees it before booking (Airbnb's general location): a circle, never the
 * exact spot. Needs a Google Maps API key; callers show it only when `mapConfig.apiKey` is set.
 */
export function ApproximateAreaMap(props: ApproximateAreaMapProps) {
  return (
    <MapsProvider>
      <AreaMap {...props} />
    </MapsProvider>
  );
}

function AreaMap({ center, radiusMeters, label, className }: ApproximateAreaMapProps) {
  const colorScheme = useMapColorScheme();
  const zoom = useMapZoom(AREA_ZOOM);
  const diameterPx = (2 * radiusMeters) / metersPerPixel(zoom.zoom, center.latitude);

  return (
    <div className={cn("relative isolate h-64 overflow-hidden rounded-lg border bg-muted", className)} role="region" aria-label={label}>
      <GoogleMap
        key={colorScheme}
        mapId={mapConfig.mapId}
        colorScheme={colorScheme}
        defaultCenter={{ lat: center.latitude, lng: center.longitude }}
        defaultZoom={AREA_ZOOM}
        minZoom={10}
        maxZoom={16}
        disableDefaultUI
        clickableIcons={false}
        gestureHandling="cooperative"
        onZoomChanged={(event) => zoom.onZoomChanged(event.detail.zoom)}
        className="h-full w-full"
      >
        <AdvancedMarker position={{ lat: center.latitude, lng: center.longitude }} anchorLeft="-50%" anchorTop="-50%">
          <span
            aria-hidden
            className="pointer-events-none block rounded-full border-2 border-primary bg-primary/15"
            style={{ width: diameterPx, height: diameterPx }}
          />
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
