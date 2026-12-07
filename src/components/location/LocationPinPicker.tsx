"use client";

import { Map as GoogleMap } from "@vis.gl/react-google-maps";
import { LocateFixed, MapPin, Minus, Plus, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { mapConfig } from "@/config/map";
import { PIN_ZOOM, useLocationPinPicker } from "@/hooks/useLocationPinPicker";
import { useMapColorScheme } from "@/hooks/useMapColorScheme";
import type { LatLng } from "@/lib/geo";
import { cn } from "@/lib/utils";
import { MapsProvider } from "./MapsProvider";

type LocationPinPickerProps = {
  value: LatLng;
  onChange: (point: LatLng) => void;
  /** The address's own point: the picker warns when the pin is far from it. */
  anchor?: LatLng | null;
  /** Read by screen readers: what the pin marks. */
  label?: string;
  className?: string;
};

/**
 * "Is the pin in the right spot?" (Airbnb, Uber): a map with a pin fixed in its centre; dragging the map moves the
 * spot under the pin. Zoom buttons, "Use my location", and a warning when the pin is more than 1 km from the address.
 * Needs a Google Maps API key; callers show it only when `mapConfig.apiKey` is set.
 */
export function LocationPinPicker(props: LocationPinPickerProps) {
  return (
    <MapsProvider>
      <PinPickerMap {...props} />
    </MapsProvider>
  );
}

function PinPickerMap({ value, onChange, anchor, label = "Pick-up spot", className }: LocationPinPickerProps) {
  const colorScheme = useMapColorScheme();
  const picker = useLocationPinPicker(value, onChange, anchor);

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div
        className="relative isolate h-72 overflow-hidden rounded-lg border bg-muted sm:h-80"
        role="region"
        aria-label={`${label}: drag the map to move the pin`}
      >
        <GoogleMap
          key={colorScheme}
          mapId={mapConfig.mapId}
          colorScheme={colorScheme}
          defaultCenter={{ lat: value.latitude, lng: value.longitude }}
          defaultZoom={PIN_ZOOM}
          minZoom={mapConfig.minZoom}
          disableDefaultUI
          clickableIcons={false}
          gestureHandling="greedy"
          onDragstart={picker.onDragStart}
          onIdle={picker.onIdle}
          className="h-full w-full"
        />
        {/* The pin is the map's centre: its tip sits on the centre point. */}
        <div className="pointer-events-none absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-full flex-col items-center">
          <MapPin
            aria-hidden
            className={cn(
              "size-10 fill-primary stroke-background drop-shadow-md transition-transform duration-150 ease-standard",
              picker.dragging && "-translate-y-2",
            )}
            strokeWidth={1.5}
          />
        </div>
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground/40 transition-opacity",
            picker.dragging ? "opacity-100" : "opacity-0",
          )}
        />
        <div className="absolute top-3 right-3 flex flex-col overflow-hidden rounded-md shadow-sm">
          <Button type="button" variant="overlay" size="icon" className="rounded-none shadow-none" aria-label="Zoom in" onClick={picker.zoomIn}>
            <Plus />
          </Button>
          <Button type="button" variant="overlay" size="icon" className="rounded-none border-t shadow-none" aria-label="Zoom out" onClick={picker.zoomOut}>
            <Minus />
          </Button>
        </div>
        <Button
          type="button"
          variant="overlay"
          size="sm"
          className="absolute bottom-3 left-3"
          onClick={picker.useMyLocation}
          disabled={picker.locating}
        >
          {picker.locating ? <Spinner /> : <LocateFixed />}
          Use my location
        </Button>
      </div>
      {picker.locateFailed && (
        <p className="text-body-sm text-muted-foreground">Your browser did not share your location. Drag the map instead.</p>
      )}
      {picker.farFromAddress && (
        <Alert variant="warning">
          <TriangleAlert />
          <AlertDescription>
            The pin is more than 1 km from the address. Make sure it marks where the car is parked, or change the
            address.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
