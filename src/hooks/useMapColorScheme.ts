"use client";

import { useTheme } from "next-themes";
import { ColorScheme } from "@vis.gl/react-google-maps";

/**
 * The Google map colour scheme for the app's theme. Google applies it only when a map is created, so maps use it as
 * their `key` too (a theme change re-creates them).
 */
export function useMapColorScheme() {
  const { resolvedTheme } = useTheme();
  return resolvedTheme === "dark" ? ColorScheme.DARK : ColorScheme.LIGHT;
}
