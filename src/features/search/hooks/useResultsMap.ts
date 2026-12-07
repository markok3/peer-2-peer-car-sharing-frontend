"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { ColorScheme, useMap } from "@vis.gl/react-google-maps";
import { mapConfig } from "@/config/map";
import { boundsAround, distanceKm, type LatLng } from "@/lib/geo";
import type { SearchArea } from "../models/SearchArea";
import type { SearchPlace } from "./useSearchPlace";

/** The area in view: its bounds, centre and a radius reaching the corners (at most the search's largest). */
function areaOf(map: google.maps.Map): SearchArea | null {
  const bounds = map.getBounds();
  const mapCenter = map.getCenter();
  if (!bounds || !mapCenter) return null;
  const northEast = bounds.getNorthEast();
  const southWest = bounds.getSouthWest();
  const center = { latitude: mapCenter.lat(), longitude: mapCenter.lng() };
  const corner = { latitude: northEast.lat(), longitude: northEast.lng() };
  return {
    center,
    radiusKm: Math.min(Math.max(distanceKm(center, corner), 0.5), mapConfig.maxSearchRadiusKm),
    bounds: { west: southWest.lng(), south: southWest.lat(), east: northEast.lng(), north: northEast.lat() },
  };
}

type Camera = { center: google.maps.LatLngLiteral; zoom: number };

/**
 * UI hook for the search map (call it inside `<APIProvider>`): the Google map's colour scheme (light or dark with
 * the theme), moving to the place the renter searched for, and reporting the area in view once the map settles.
 */
export function useResultsMap(place: SearchPlace, onAreaChange: (area: SearchArea) => void) {
  const map = useMap();
  const { resolvedTheme } = useTheme();
  const [ready, setReady] = useState(false);
  // Google sets the colour scheme only when a map is created, so a theme change re-creates the map at this camera.
  const [camera, setCamera] = useState<Camera>({
    center: { lat: mapConfig.defaultPlace.latitude, lng: mapConfig.defaultPlace.longitude },
    zoom: mapConfig.defaultZoom,
  });

  // Go to the searched place (its "idle" then reports the area); with none, or not found, search where the map is.
  const placeKey = place.status === "found" ? `${place.place.latitude},${place.place.longitude}` : place.status;
  useEffect(() => {
    if (!ready || !map || place.status === "loading") return;
    if (place.status !== "found") {
      const area = areaOf(map);
      if (area) onAreaChange(area);
      return;
    }
    const { bounds, latitude, longitude } = place.place;
    // Fit a street or a neighbourhood; a city's (or municipality's) box is too wide to see the pins, so centre on it.
    const small =
      bounds &&
      distanceKm({ latitude: bounds.south, longitude: bounds.west }, { latitude: bounds.north, longitude: bounds.east }) <
        mapConfig.fitPlaceMaxKm;
    if (bounds && small) {
      map.fitBounds(bounds, 32);
    } else {
      map.setCenter({ lat: latitude, lng: longitude });
      map.setZoom(mapConfig.defaultZoom);
    }
    // Not on `map`: a theme change re-creates the map, which keeps its camera instead of going back to the place.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- placeKey stands for the place; runs per place, not per render
  }, [ready, placeKey]);

  /** The map settled after loading, a move or a zoom. */
  const onIdle = () => {
    if (!map) return;
    const center = map.getCenter();
    if (center) setCamera({ center: center.toJSON(), zoom: map.getZoom() ?? mapConfig.defaultZoom });
    if (!ready) {
      setReady(true); // the effect above makes the first search
      return;
    }
    const area = areaOf(map);
    if (area && place.status !== "loading") onAreaChange(area);
  };

  /**
   * Where the popup of a car goes so it stays inside the map: above its pin, or below it when the pin is in the
   * top half; shifted right or left near the map's sides. Returns the AdvancedMarker anchor offsets.
   */
  const popupAnchor = (point: LatLng) => {
    const bounds = map?.getBounds();
    if (!bounds) return { anchorLeft: "-50%", anchorTop: "calc(-100% - 1.5rem)" };
    const northEast = bounds.getNorthEast();
    const southWest = bounds.getSouthWest();
    const x = (point.longitude - southWest.lng()) / (northEast.lng() - southWest.lng());
    const y = (northEast.lat() - point.latitude) / (northEast.lat() - southWest.lat());
    return {
      anchorLeft: x < 0.3 ? "-2rem" : x > 0.7 ? "calc(-100% + 2rem)" : "-50%",
      anchorTop: y < 0.55 ? "1.5rem" : "calc(-100% - 1.5rem)",
    };
  };

  return {
    popupAnchor,
    colorScheme: resolvedTheme === "dark" ? ColorScheme.DARK : ColorScheme.LIGHT,
    camera,
    onIdle,
    zoomIn: () => map?.setZoom((map.getZoom() ?? mapConfig.defaultZoom) + 1),
    zoomOut: () => map?.setZoom((map.getZoom() ?? mapConfig.defaultZoom) - 1),
  };
}

/** Without a map (no API key): search around the place the renter typed, or the default place. */
export function useAreaWithoutMap(place: SearchPlace, onAreaChange: (area: SearchArea) => void) {
  const center: LatLng | null =
    place.status === "loading" ? null : place.status === "found" ? place.place : mapConfig.defaultPlace;
  const key = center ? `${center.latitude},${center.longitude}` : null;
  useEffect(() => {
    if (!center) return;
    onAreaChange({
      center: { latitude: center.latitude, longitude: center.longitude },
      radiusKm: mapConfig.fallbackRadiusKm,
      bounds: boundsAround(center, mapConfig.fallbackRadiusKm),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- key stands for the centre
  }, [key]);
}

