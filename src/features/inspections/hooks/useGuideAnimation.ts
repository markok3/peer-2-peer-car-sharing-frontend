"use client";

import { useEffect, useState } from "react";
import type { PhotoSlot } from "../models/TripInspection";

const ORDER: PhotoSlot[] = ["FRONT", "LEFT", "BACK", "RIGHT"];

/** UI hook: walks the camera around the car on the photo guide, one side every 1.6 s. */
export function useGuideAnimation(enabled: boolean, fixed?: PhotoSlot) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % ORDER.length), 1600);
    return () => window.clearInterval(timer);
  }, [enabled]);

  return enabled ? ORDER[index] : fixed;
}
