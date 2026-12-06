"use client";

import type { ReactNode } from "react";
import { ArrowUpDown, Truck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { vehicleTypeLabels } from "@/features/listing";
import type { CarSearch } from "../hooks/useCarSearch";
import { PRICE_MAX, PRICE_MIN, sortLabels } from "../models/SearchFilters";
import { AllFiltersSheet } from "./AllFiltersSheet";
import { FilterChip } from "./FilterChip";
import {
  formatPriceRange,
  MakeFilter,
  PriceFilter,
  SeatsFilter,
  SortFilter,
  VehicleTypeFilter,
} from "./SearchFilterControls";

/** Row of filter chips under the header: sort, price, type, make, seats, quick toggles, all filters. */
export function SearchFilterBar({ search }: { search: CarSearch }) {
  const { filters, update } = search;
  const priceActive = filters.priceRange[0] !== PRICE_MIN || filters.priceRange[1] !== PRICE_MAX;
  const isElectric = filters.fuel.includes("electric");

  return (
    <div className="flex items-center gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8 [&>*]:shrink-0">
      <ChipPopover
        label={filters.sort === "relevance" ? "Sort" : sortLabels[filters.sort]}
        icon={<ArrowUpDown />}
        active={filters.sort !== "relevance"}
        title="Sort by"
        onClear={() => update("sort", "relevance")}
      >
        <SortFilter value={filters.sort} onChange={(value) => update("sort", value)} />
      </ChipPopover>
      <ChipPopover
        label={priceActive ? formatPriceRange(filters.priceRange) : "Price"}
        active={priceActive}
        title="Price per day"
        onClear={() => update("priceRange", [PRICE_MIN, PRICE_MAX])}
      >
        <PriceFilter value={filters.priceRange} onChange={(value) => update("priceRange", value)} />
      </ChipPopover>
      <ChipPopover
        label={
          filters.vehicleTypes.length === 1
            ? vehicleTypeLabels[filters.vehicleTypes[0]]
            : filters.vehicleTypes.length > 1
              ? `Vehicle types · ${filters.vehicleTypes.length}`
              : "Vehicle type"
        }
        active={filters.vehicleTypes.length > 0}
        title="Vehicle type"
        onClear={() => update("vehicleTypes", [])}
        wide
      >
        <VehicleTypeFilter value={filters.vehicleTypes} onChange={(value) => update("vehicleTypes", value)} />
      </ChipPopover>
      <ChipPopover
        label={filters.makes.length ? `Make · ${filters.makes.length}` : "Make & model"}
        active={filters.makes.length > 0}
        title="Make"
        onClear={() => update("makes", [])}
        wide
      >
        <div className="max-h-72 overflow-y-auto pr-1">
          <MakeFilter value={filters.makes} onChange={(value) => update("makes", value)} />
        </div>
      </ChipPopover>
      <ChipPopover
        label={filters.minSeats ? `${filters.minSeats}+ seats` : "Seats"}
        active={filters.minSeats !== null}
        title="Seats"
        onClear={() => update("minSeats", null)}
      >
        <SeatsFilter value={filters.minSeats} onChange={(value) => update("minSeats", value)} />
      </ChipPopover>
      <FilterChip
        active={isElectric}
        onClick={() =>
          update("fuel", isElectric ? filters.fuel.filter((fuel) => fuel !== "electric") : [...filters.fuel, "electric"])
        }
      >
        <Zap /> Electric
      </FilterChip>
      <FilterChip active={filters.deliveryOnly} onClick={() => update("deliveryOnly", !filters.deliveryOnly)}>
        <Truck /> Deliver to me
      </FilterChip>
      <FilterChip active={filters.instantBookOnly} onClick={() => update("instantBookOnly", !filters.instantBookOnly)}>
        Book instantly
      </FilterChip>
      <AllFiltersSheet search={search} />
    </div>
  );
}

type ChipPopoverProps = {
  label: string;
  title: string;
  active: boolean;
  icon?: ReactNode;
  wide?: boolean;
  onClear: () => void;
  children: ReactNode;
};

function ChipPopover({ label, title, active, icon, wide = false, onClear, children }: ChipPopoverProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <FilterChip active={active} withChevron>
          {icon}
          {label}
        </FilterChip>
      </PopoverTrigger>
      <PopoverContent align="start" className={wide ? "w-96" : "w-80"}>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-label font-semibold">{title}</h3>
            <Button variant="link" size="sm" className="h-auto px-0" onClick={onClear} disabled={!active}>
              Clear
            </Button>
          </div>
          {children}
        </div>
      </PopoverContent>
    </Popover>
  );
}
