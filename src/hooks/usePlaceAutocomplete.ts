"use client";

import { useEffect, useRef, useState } from "react";
import { useMapsLibrary } from "@vis.gl/react-google-maps";
import { serviceArea } from "@/config/serviceArea";
import type { LatLng } from "@/lib/geo";
import {
  placeFields,
  placeTypesOf,
  toPickedPlace,
  toSuggestion,
  type PickedPlace,
  type PlaceKind,
  type PlaceSuggestion,
} from "@/lib/maps/places";

const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_MS = 250;
/** Suggestions near this point come first (not only them). */
const BIAS_RADIUS_METERS = 50_000;

type Options = {
  /** What the person typed. */
  input: string;
  /** Ask only while the person is typing (not after they chose a suggestion). */
  enabled: boolean;
  kind: PlaceKind;
  bias?: LatLng;
};

type Lookup = { query: string; suggestions: PlaceSuggestion[]; failed: boolean };

/**
 * Google Places API (New) autocomplete (call it inside `<MapsProvider>`): suggestions for what is typed, debounced,
 * and `choose`, which reads the chosen place's point, extent and address parts. Typing and the one `fetchFields` of
 * a choice share a session token, so Google bills them as one session; a new one starts after each choice.
 */
export function usePlaceAutocomplete({ input, enabled, kind, bias }: Options) {
  const places = useMapsLibrary("places");
  const session = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const query = input.trim();
  const active = enabled && !!places && query.length >= MIN_QUERY_LENGTH;
  const biasLatitude = bias?.latitude;
  const biasLongitude = bias?.longitude;

  useEffect(() => {
    if (!active || !places) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      session.current ??= new places.AutocompleteSessionToken();
      try {
        const { suggestions } = await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: query,
          sessionToken: session.current,
          includedPrimaryTypes: placeTypesOf[kind],
          includedRegionCodes: [serviceArea.regionCode],
          locationBias:
            biasLatitude !== undefined && biasLongitude !== undefined
              ? { center: { lat: biasLatitude, lng: biasLongitude }, radius: BIAS_RADIUS_METERS }
              : undefined,
        });
        if (cancelled) return;
        setLookup({
          query,
          suggestions: suggestions.flatMap((suggestion) =>
            suggestion.placePrediction ? [toSuggestion(suggestion.placePrediction)] : [],
          ),
          failed: false,
        });
      } catch {
        if (!cancelled) setLookup({ query, suggestions: [], failed: true });
      }
    }, DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [active, places, query, kind, biasLatitude, biasLongitude]);

  const current = active && lookup?.query === query ? lookup : null;

  /** The chosen suggestion as a place; null when Places has no point for it. Ends the billing session. */
  async function choose(suggestion: PlaceSuggestion): Promise<PickedPlace | null> {
    const place = suggestion.prediction.toPlace();
    session.current = null;
    await place.fetchFields({ fields: placeFields });
    return toPickedPlace(place, suggestion);
  }

  return {
    /** The Places library has loaded. */
    ready: !!places,
    suggestions: current?.suggestions ?? [],
    loading: active && !current,
    failed: current?.failed ?? false,
    choose,
  };
}

type PlaceFieldOptions = {
  value: string;
  onValueChange: (value: string) => void;
  onPlaceSelect: (place: PickedPlace) => void;
  kind: PlaceKind;
  bias?: LatLng;
};

/**
 * UI hook of `PlaceAutocomplete`: the suggestion list opens while the person types and closes when they choose,
 * press Escape or leave the field. Choosing puts the suggestion in the input at once, then reports the place.
 */
export function usePlaceField({ value, onValueChange, onPlaceSelect, kind, bias }: PlaceFieldOptions) {
  const [typing, setTyping] = useState(false);
  const [open, setOpen] = useState(false);
  const places = usePlaceAutocomplete({ input: value, enabled: typing, kind, bias });
  const showList = open && typing && value.trim().length >= MIN_QUERY_LENGTH && places.ready;

  function change(next: string) {
    onValueChange(next);
    setTyping(true);
    setOpen(true);
  }

  async function select(suggestion: PlaceSuggestion) {
    onValueChange(kind === "address" ? suggestion.mainText : suggestion.text);
    setTyping(false);
    setOpen(false);
    try {
      const place = await places.choose(suggestion);
      if (place) onPlaceSelect(place);
    } catch {
      // The text stays in the field; the form looks the address up when it is sent.
    }
  }

  return {
    showList,
    close: () => setOpen(false),
    change,
    select,
    suggestions: places.suggestions,
    loading: places.loading,
    failed: places.failed,
  };
}
