"use client";

import { useEffect, useState } from "react";
import { getMileageCharges } from "../api/paymentsApi";
import type { MileageCharge } from "../models/MileageCharge";

/** My extra kilometres charges, newest first (extra mileage v1); empty while loading or when there are none. */
export function useMileageCharges() {
  const [charges, setCharges] = useState<MileageCharge[]>([]);

  useEffect(() => {
    let current = true;
    getMileageCharges().then((response) => {
      if (current && response.ok) setCharges(response.data);
    });
    return () => {
      current = false;
    };
  }, []);

  return charges;
}
