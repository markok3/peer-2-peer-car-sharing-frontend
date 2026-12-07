"use client";

import { useId, type ComponentProps } from "react";
import { MapPin, TriangleAlert } from "lucide-react";
import { Command, CommandEmpty, CommandItem, CommandList } from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";
import { mapConfig } from "@/config/map";
import { usePlaceField } from "@/hooks/usePlaceAutocomplete";
import type { LatLng } from "@/lib/geo";
import type { PickedPlace, PlaceKind } from "@/lib/maps/places";
import { cn } from "@/lib/utils";
import { MapsProvider } from "./MapsProvider";

type PlaceAutocompleteProps = Omit<ComponentProps<typeof Input>, "value" | "onChange" | "defaultValue"> & {
  value: string;
  onValueChange: (value: string) => void;
  /** The person chose a suggestion: its point, extent and address parts. */
  onPlaceSelect: (place: PickedPlace) => void;
  /** "address" offers street addresses only (where a car is parked); "any" also cities, airports and places. */
  kind?: PlaceKind;
  /** Suggestions near this point come first. */
  bias?: LatLng;
};

/**
 * A text input with Google Places suggestions under it (shadcn `Input`, `Popover` and `Command`; arrows and Enter
 * choose). What is typed stays usable without choosing. Without a Google Maps API key it is a plain input.
 */
export function PlaceAutocomplete(props: PlaceAutocompleteProps) {
  if (!mapConfig.apiKey) {
    const { value, onValueChange, onPlaceSelect, kind, bias, ...inputProps } = props;
    void [onPlaceSelect, kind, bias]; // suggestions only
    return <Input {...inputProps} value={value} onChange={(event) => onValueChange(event.target.value)} />;
  }
  return (
    <MapsProvider>
      <GooglePlaceInput {...props} />
    </MapsProvider>
  );
}

function GooglePlaceInput({
  value,
  onValueChange,
  onPlaceSelect,
  kind = "any",
  bias,
  onKeyDown,
  onBlur,
  ...inputProps
}: PlaceAutocompleteProps) {
  const listId = useId();
  const field = usePlaceField({ value, onValueChange, onPlaceSelect, kind, bias });

  return (
    // Command only for its keyboard handling and list; display: contents keeps the input where the caller put it.
    <Command shouldFilter={false} loop className="contents">
      <Popover open={field.showList} onOpenChange={(open) => !open && field.close()}>
        <PopoverAnchor asChild>
          <Input
            {...inputProps}
            value={value}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={field.showList}
            aria-controls={field.showList ? listId : undefined}
            autoComplete="off"
            onChange={(event) => field.change(event.target.value)}
            onKeyDown={(event) => {
              onKeyDown?.(event);
              if (event.key === "Escape") field.close();
              // Without a list, Enter submits the form and the arrows, Home and End move the caret; the list's
              // keyboard handling must not take them.
              const listKeys = ["Enter", "ArrowDown", "ArrowUp"];
              if (event.key === "Home" || event.key === "End" || (!field.showList && listKeys.includes(event.key))) {
                event.stopPropagation();
              }
            }}
            onBlur={(event) => {
              onBlur?.(event);
              field.close();
            }}
          />
        </PopoverAnchor>
        <PopoverContent
          align="start"
          className="w-(--radix-popover-trigger-width) min-w-72 p-0"
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          // Keep the focus in the input, so choosing with the mouse doesn't close the list first.
          onMouseDown={(event) => event.preventDefault()}
        >
          <CommandList id={listId} aria-label="Suggestions">
            {field.loading ? (
              <div role="status" className="flex items-center gap-2 px-3 py-3 text-body-sm text-muted-foreground">
                <Spinner /> Looking for places
              </div>
            ) : field.failed ? (
              <div className="flex items-start gap-2 px-3 py-3 text-body-sm text-muted-foreground">
                <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                Suggestions aren&apos;t available right now. You can keep typing.
              </div>
            ) : (
              <CommandEmpty>No matching places.</CommandEmpty>
            )}
            {!field.loading &&
              field.suggestions.map((suggestion) => (
                <CommandItem
                  key={suggestion.placeId}
                  value={suggestion.placeId}
                  onSelect={() => field.select(suggestion)}
                  className="items-start gap-3 px-3 py-2.5"
                >
                  <MapPin className="mt-0.5 text-muted-foreground" />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">{suggestion.mainText}</span>
                    {suggestion.secondaryText && (
                      <span className="truncate text-caption text-muted-foreground">{suggestion.secondaryText}</span>
                    )}
                  </span>
                </CommandItem>
              ))}
          </CommandList>
          <p className={cn("border-t px-3 py-1.5 text-right text-caption text-muted-foreground")}>Powered by Google</p>
        </PopoverContent>
      </Popover>
    </Command>
  );
}
