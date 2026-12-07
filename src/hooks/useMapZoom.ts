"use client";

import { useState } from "react";
import { useMap } from "@vis.gl/react-google-maps";

/** UI hook for small read-only maps: the current zoom (to size overlays in metres) and zoom buttons. */
export function useMapZoom(initialZoom: number) {
  const map = useMap();
  const [zoom, setZoom] = useState(initialZoom);
  return {
    zoom,
    onZoomChanged: (next: number) => setZoom(next),
    zoomIn: () => map?.setZoom((map.getZoom() ?? zoom) + 1),
    zoomOut: () => map?.setZoom((map.getZoom() ?? zoom) - 1),
  };
}
