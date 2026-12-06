"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { CarSummary } from "@/features/listing";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

type ResultsMapProps = {
  cars: CarSummary[];
  hoveredCarId: string | null;
  onHoverChange: (carId: string | null) => void;
  className?: string;
};

/**
 * Placeholder map with price pins, the renter's location and map controls.
 * Swap the background for MapLibre/Mapbox later; the pins already use the marker colour roles.
 */
export function ResultsMap({ cars, hoveredCarId, onHoverChange, className }: ResultsMapProps) {
  return (
    <div
      className={cn("relative isolate h-full w-full overflow-hidden bg-muted", className)}
      role="region"
      aria-label="Map of cars"
    >
      {/* Fake streets and water so the placeholder reads as a map */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />
      <div aria-hidden className="absolute -right-16 -bottom-24 -z-10 size-96 rounded-full bg-sky-100 dark:bg-sky-950" />
      <div aria-hidden className="absolute top-[38%] -left-10 -z-10 h-3 w-[130%] -rotate-12 bg-card" />
      <div aria-hidden className="absolute top-0 left-[44%] -z-10 h-full w-3 rotate-6 bg-card" />
      <div aria-hidden className="absolute top-[70%] -left-10 -z-10 h-2 w-[130%] rotate-3 bg-card" />

      {/* Renter location */}
      <span aria-hidden className="absolute top-1/2 left-1/2 flex size-12 -translate-1/2 items-center justify-center rounded-full bg-marker-user/20">
        <span className="size-4 rounded-full bg-marker-user ring-[3px] ring-card" />
      </span>

      {cars.map((car) => {
        const selected = car.id === hoveredCarId;
        return (
          <button
            key={car.id}
            type="button"
            onMouseEnter={() => onHoverChange(car.id)}
            onMouseLeave={() => onHoverChange(null)}
            onFocus={() => onHoverChange(car.id)}
            onBlur={() => onHoverChange(null)}
            style={{ left: `${car.mapPosition.x}%`, top: `${car.mapPosition.y}%` }}
            aria-label={`${car.make} ${car.model}, ${formatPrice(car.pricePerDay, car.currency)} per day`}
            className={cn(
              "absolute -translate-1/2 cursor-pointer rounded-full border-2 border-marker-available bg-card px-2.5 py-1 text-label font-semibold text-foreground tabular-nums shadow-sm transition-transform duration-150 ease-standard",
              selected && "z-10 scale-110 border-marker-selected bg-marker-selected text-background shadow-md",
            )}
          >
            {formatPrice(car.pricePerDay, car.currency)}
          </button>
        );
      })}

      <div className="absolute top-3 left-3 flex items-center gap-2 rounded-full bg-card/95 px-3 py-2 shadow-sm backdrop-blur">
        <Checkbox id="search-as-move" defaultChecked />
        <Label htmlFor="search-as-move" className="font-normal">
          Search as I move the map
        </Label>
      </div>
      <div className="absolute top-3 right-3 flex flex-col overflow-hidden rounded-md shadow-sm">
        <Button variant="overlay" size="icon" className="rounded-none shadow-none" aria-label="Zoom in">
          <Plus />
        </Button>
        <Button variant="overlay" size="icon" className="rounded-none border-t shadow-none" aria-label="Zoom out">
          <Minus />
        </Button>
      </div>
      <p className="absolute bottom-2 left-3 text-caption text-muted-foreground">Map placeholder</p>
    </div>
  );
}
