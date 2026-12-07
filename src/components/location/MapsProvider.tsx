"use client";

import type { ReactNode } from "react";
import { APIProvider } from "@vis.gl/react-google-maps";
import { mapConfig } from "@/config/map";

/**
 * Loads the Google Maps JavaScript API for the maps and address suggestions inside it. Every map in the app uses
 * this one, so the script is loaded once with the same settings. Render it only when `mapConfig.apiKey` is set.
 */
export function MapsProvider({ children }: { children: ReactNode }) {
  return <APIProvider apiKey={mapConfig.apiKey}>{children}</APIProvider>;
}
