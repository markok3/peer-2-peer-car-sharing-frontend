"use client";

import { AdvancedMarker, APIProvider, Map as GoogleMap } from "@vis.gl/react-google-maps";
import { MapPinned, Minus, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { PageSpinner, Spinner } from "@/components/ui/spinner";
import { CarCard } from "@/features/listing";
import { mapConfig } from "@/config/map";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { CarSearch } from "../hooks/useCarSearch";
import { useAreaWithoutMap, useResultsMap } from "../hooks/useResultsMap";
import { SaveCarButton } from "./SaveCarButton";

type ResultsMapProps = {
  search: CarSearch;
  className?: string;
};

/**
 * Interactive Google map of the results: a price pin per car, linked with the cards (hovering one highlights the
 * other; clicking a pin opens a popup with the car and scrolls to its card), and a new search whenever the map
 * moves or zooms.
 * Without an API key it shows a note, and the search runs around the searched place.
 */
export function ResultsMap({ search, className }: ResultsMapProps) {
  return (
    <div className={cn("relative isolate h-full w-full overflow-hidden bg-muted", className)} role="region" aria-label="Map of cars">
      {mapConfig.apiKey ? (
        <APIProvider apiKey={mapConfig.apiKey}>
          <ResultsGoogleMap search={search} />
        </APIProvider>
      ) : (
        <MapKeyMissing search={search} />
      )}
    </div>
  );
}

function ResultsGoogleMap({ search }: { search: CarSearch }) {
  const { results, hoveredCarId, setHoveredCarId, selectedCar, selectCar, loading } = search;
  const { colorScheme, camera, onIdle, zoomIn, zoomOut, popupAnchor } = useResultsMap(search.place, search.onMapAreaChange);

  return (
    <>
      <GoogleMap
        key={colorScheme}
        mapId={mapConfig.mapId}
        colorScheme={colorScheme}
        defaultCenter={camera.center}
        defaultZoom={camera.zoom}
        minZoom={mapConfig.minZoom}
        disableDefaultUI
        clickableIcons={false}
        gestureHandling="greedy"
        onIdle={onIdle}
        onClick={() => selectCar(null)}
        className="h-full w-full"
      >
        {results.map((car) => {
          const active = car.id === hoveredCarId || car.id === selectedCar?.id;
          return (
            <AdvancedMarker
              key={car.id}
              position={{ lat: car.latitude, lng: car.longitude }}
              title={`${car.make} ${car.model}, ${formatPrice(car.pricePerDay, car.currency)} per day`}
              anchorLeft="-50%"
              anchorTop="-50%"
              zIndex={active ? 2 : 1}
              onClick={() => search.onPinClick(car.id)}
              onMouseEnter={() => setHoveredCarId(car.id)}
              onMouseLeave={() => setHoveredCarId(null)}
            >
              <span
                className={cn(
                  "block rounded-full border-2 border-marker-available bg-card px-2.5 py-1 font-sans text-label font-semibold text-foreground tabular-nums shadow-sm transition-transform duration-150 ease-standard",
                  active && "scale-110 border-marker-selected bg-marker-selected text-background shadow-md",
                )}
              >
                {formatPrice(car.pricePerDay, car.currency)}
              </span>
            </AdvancedMarker>
          );
        })}
        {selectedCar && (
          // Popup next to the selected pin: the car's card; clicking it (or the pin again) opens the car page.
          <AdvancedMarker
            key={`popup-${selectedCar.id}`}
            position={{ lat: selectedCar.latitude, lng: selectedCar.longitude }}
            {...popupAnchor(selectedCar)}
            zIndex={3}
            // A clickable marker gets the clicks itself (a plain one lets them through to the map, which would close
            // it), so the card's link, heart and close button work.
            clickable
          >
            <div className="relative w-64">
              <CarCard
                car={selectedCar}
                variant="compact"
                action={<SaveCarButton car={selectedCar} />}
                className="shadow-lg"
              />
              <Button
                variant="overlay"
                size="icon"
                className="absolute -top-3 -right-3 z-30 size-8 rounded-full"
                aria-label="Close"
                onClick={() => selectCar(null)}
              >
                <X />
              </Button>
            </div>
          </AdvancedMarker>
        )}
      </GoogleMap>

      {search.firstLoad && !search.error ? (
        // The first search of the page: the large car loader over the map until the first cars are in.
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-[2px]">
          <PageSpinner label="Finding cars in this area" />
        </div>
      ) : loading && (
        <div className="absolute top-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-card/95 px-3 py-2 text-body-sm shadow-sm backdrop-blur">
          <Spinner /> Searching this area
        </div>
      )}

      <div className="absolute top-3 right-3 flex flex-col overflow-hidden rounded-md shadow-sm">
        <Button variant="overlay" size="icon" className="rounded-none shadow-none" aria-label="Zoom in" onClick={zoomIn}>
          <Plus />
        </Button>
        <Button variant="overlay" size="icon" className="rounded-none border-t shadow-none" aria-label="Zoom out" onClick={zoomOut}>
          <Minus />
        </Button>
      </div>

    </>
  );
}

/** No NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: say so, and still search around the place. */
function MapKeyMissing({ search }: { search: CarSearch }) {
  useAreaWithoutMap(search.place, search.onMapAreaChange);
  return (
    <Empty className="h-full">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <MapPinned />
        </EmptyMedia>
        <EmptyTitle>The map needs a Google Maps API key</EmptyTitle>
        <EmptyDescription>
          Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to .env.local and restart the dev server. Results show cars within{" "}
          {mapConfig.fallbackRadiusKm} km of the searched place meanwhile.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
