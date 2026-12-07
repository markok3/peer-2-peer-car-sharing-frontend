"use client";

import type { FormEvent } from "react";
import { MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { PlaceAutocomplete } from "@/components/location/PlaceAutocomplete";
import { cn } from "@/lib/utils";
import { useSearchForm } from "../hooks/useSearchForm";
import { SearchDateTimeField } from "./SearchDateTimeField";

type SearchBarProps = {
  /** "hero": large bar on the home page. "compact": slim pill in the search page header. */
  variant?: "hero" | "compact";
  defaultLocation?: string;
  className?: string;
};

/** Where / From / Until search bar with the round search button. */
export function SearchBar({ variant = "hero", defaultLocation, className }: SearchBarProps) {
  const form = useSearchForm({ location: defaultLocation });
  const compact = variant === "compact";

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    form.submit();
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn(
        "flex border bg-card text-card-foreground",
        compact
          ? "h-11 w-full max-w-xl items-center rounded-full pl-4 shadow-sm"
          : "w-full flex-col gap-1 rounded-xl p-2 shadow-lg md:flex-row md:items-center md:gap-0 md:rounded-full md:py-1.5 md:pr-1.5 md:pl-2",
        className,
      )}
    >
      <label className={cn("flex min-w-0 flex-1 flex-col", !compact && "gap-0.5 px-5 py-2")}>
        {!compact && <span className="text-caption text-muted-foreground">Where</span>}
        <span className="flex items-center gap-1.5">
          <MapPin className={cn("size-4 shrink-0", compact ? "text-primary" : "text-muted-foreground")} />
          <PlaceAutocomplete
            value={form.location}
            onValueChange={form.setLocation}
            onPlaceSelect={form.choosePlace}
            bias={form.bias}
            aria-label="Where"
            placeholder="City, airport, address or hotel"
            className={cn(
              "h-auto w-full min-w-0 rounded-none border-0 bg-transparent p-0 shadow-none outline-none placeholder:text-muted-foreground focus-visible:ring-0 dark:bg-transparent",
              compact ? "text-body-sm md:text-body-sm" : "text-body md:text-body",
            )}
          />
        </span>
      </label>
      <Separator orientation="vertical" className={cn(compact ? "h-6" : "hidden h-10 md:block")} />
      {!compact && <Separator className="md:hidden" />}
      <SearchDateTimeField
        label="From"
        edge="from"
        dates={form.dates}
        onDatesChange={form.setDates}
        time={form.startTime}
        onTimeChange={form.setStartTime}
        compact={compact}
      />
      <Separator orientation="vertical" className={cn(compact ? "h-6" : "hidden h-10 md:block")} />
      {!compact && <Separator className="md:hidden" />}
      <SearchDateTimeField
        label="Until"
        edge="to"
        dates={form.dates}
        onDatesChange={form.setDates}
        time={form.endTime}
        onTimeChange={form.setEndTime}
        compact={compact}
      />
      {compact ? (
        <Button type="submit" size="icon-sm" className="mr-1.5 shrink-0 rounded-full" aria-label="Search">
          <Search />
        </Button>
      ) : (
        <>
          <Button type="submit" size="icon-pill" className="ml-2 hidden shrink-0 md:inline-flex" aria-label="Search">
            <Search />
          </Button>
          <Button type="submit" size="lg" className="mt-1 md:hidden">
            <Search /> Search
          </Button>
        </>
      )}
    </form>
  );
}
