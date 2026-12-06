"use client";

import type { ReactNode } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import type { CarSearch } from "../hooks/useCarSearch";
import { FilterChip } from "./FilterChip";
import {
  FuelFilter,
  MakeFilter,
  PriceFilter,
  SeatsFilter,
  SortFilter,
  TransmissionFilter,
  VehicleTypeFilter,
} from "./SearchFilterControls";

/** "All filters" side sheet with every filter, and a footer that shows the result count. */
export function AllFiltersSheet({ search }: { search: CarSearch }) {
  const { filters, update, reset, activeCount, results } = search;

  return (
    <Sheet>
      <SheetTrigger asChild>
        <FilterChip active={activeCount > 0}>
          <SlidersHorizontal /> All filters
          {activeCount > 0 && <Badge className="ml-0.5 size-5 justify-center p-0 tabular-nums">{activeCount}</Badge>}
        </FilterChip>
      </SheetTrigger>
      <SheetContent className="flex w-full flex-col gap-0 sm:max-w-md">
        <SheetHeader className="border-b">
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Narrow the cars to the ones that fit your trip.</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <div className="flex flex-col gap-6">
            <FilterSection title="Sort by">
              <SortFilter value={filters.sort} onChange={(value) => update("sort", value)} />
            </FilterSection>
            <FilterSection title="Price">
              <PriceFilter value={filters.priceRange} onChange={(value) => update("priceRange", value)} />
            </FilterSection>
            <FilterSection title="Vehicle type">
              <VehicleTypeFilter value={filters.vehicleTypes} onChange={(value) => update("vehicleTypes", value)} />
            </FilterSection>
            <FilterSection title="Seats">
              <SeatsFilter value={filters.minSeats} onChange={(value) => update("minSeats", value)} />
            </FilterSection>
            <FilterSection title="Make">
              <MakeFilter idPrefix="sheet-make" value={filters.makes} onChange={(value) => update("makes", value)} />
            </FilterSection>
            <FilterSection title="Fuel type">
              <FuelFilter value={filters.fuel} onChange={(value) => update("fuel", value)} />
            </FilterSection>
            <FilterSection title="Transmission">
              <TransmissionFilter value={filters.transmission} onChange={(value) => update("transmission", value)} />
            </FilterSection>
            <FilterSection title="Booking options" last>
              <div className="flex flex-col gap-4">
                <SwitchRow
                  id="filter-delivery"
                  label="Deliver to me"
                  description="Hosts who bring the car to your address."
                  checked={filters.deliveryOnly}
                  onChange={(value) => update("deliveryOnly", value)}
                />
                <SwitchRow
                  id="filter-instant"
                  label="Book instantly"
                  description="Confirmed right away, no waiting for the host."
                  checked={filters.instantBookOnly}
                  onChange={(value) => update("instantBookOnly", value)}
                />
                <SwitchRow
                  id="filter-allstar"
                  label="All-Star hosts"
                  description="Top-rated hosts with many completed trips."
                  checked={filters.allStarHostOnly}
                  onChange={(value) => update("allStarHostOnly", value)}
                />
              </div>
            </FilterSection>
          </div>
        </div>
        <SheetFooter className="flex-row justify-between border-t">
          <Button variant="ghost" onClick={reset}>
            Clear all
          </Button>
          <SheetClose asChild>
            <Button>Show {results.length} cars</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function FilterSection({ title, children, last = false }: { title: string; children: ReactNode; last?: boolean }) {
  return (
    <section className="flex flex-col gap-4">
      <h3 className="text-label font-semibold">{title}</h3>
      {children}
      {!last && <Separator className="mt-2" />}
    </section>
  );
}

function SwitchRow({
  id,
  label,
  description,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <Label htmlFor={id} className="flex flex-col items-start gap-0.5 font-normal">
        <span className="text-label">{label}</span>
        <span className="text-body-sm text-muted-foreground">{description}</span>
      </Label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
