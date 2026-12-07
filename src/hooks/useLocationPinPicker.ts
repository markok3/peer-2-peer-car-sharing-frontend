"use client";

import { useEffect, useRef, useState } from "react";
import { useMap } from "@vis.gl/react-google-maps";
import { distanceKm, type LatLng } from "@/lib/geo";

/** Closer than this, the map is already on the point (about a metre). */
const SAME_POINT_KM = 0.001;
/** Zoom when the point comes from outside (a new address, "Use my location"). */
export const PIN_ZOOM = 17;
/** Further than this from the address the host chose, the picker asks them to check the pin. */
export const PIN_WARNING_KM = 1;

/**
 * UI hook of `LocationPinPicker` (call it inside the picker's map): the pin is the map's centre. Dragging the map
 * moves it and reports the new point when the map settles; a point given from outside (a new address) moves the map
 * there. "Use my location" asks the browser.
 */
export function useLocationPinPicker(value: LatLng, onChange: (point: LatLng) => void, anchor?: LatLng | null) {
  const map = useMap();
  const reported = useRef<LatLng>(value);
  const [dragging, setDragging] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locateFailed, setLocateFailed] = useState(false);

  // A point from outside (not one this map reported): move the map there.
  useEffect(() => {
    if (!map || distanceKm(reported.current, value) < SAME_POINT_KM) return;
    reported.current = value;
    map.panTo({ lat: value.latitude, lng: value.longitude });
    if ((map.getZoom() ?? 0) < PIN_ZOOM - 1) map.setZoom(PIN_ZOOM);
  }, [map, value]);

  /** The map settled: its centre is the pin. */
  function onIdle() {
    setDragging(false);
    const center = map?.getCenter();
    if (!center) return;
    const point = { latitude: center.lat(), longitude: center.lng() };
    if (distanceKm(reported.current, point) < SAME_POINT_KM) return;
    reported.current = point;
    onChange(point);
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setLocateFailed(true);
      return;
    }
    setLocating(true);
    setLocateFailed(false);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        const point = { latitude: position.coords.latitude, longitude: position.coords.longitude };
        onChange(point);
      },
      () => {
        setLocating(false);
        setLocateFailed(true);
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  const farFromAddress = !!anchor && distanceKm(anchor, value) > PIN_WARNING_KM;

  return {
    onIdle,
    onDragStart: () => setDragging(true),
    dragging,
    zoomIn: () => map?.setZoom((map.getZoom() ?? PIN_ZOOM) + 1),
    zoomOut: () => map?.setZoom((map.getZoom() ?? PIN_ZOOM) - 1),
    useMyLocation,
    locating,
    locateFailed,
    farFromAddress,
  };
}
