"use client";

import { useEffect, useState } from "react";
import { unwrap } from "@/lib/api/apiResult";
import { decodeVin, getMakes, getModels, getModelYears } from "../api/vehicleCatalogApi";
import type { ModelYears, VinDecoding } from "../models/VehicleCatalog";

/**
 * Makes, models and model years from the backend's vehicle catalog, for the year → make → model pickers of
 * "Your car", and VIN decoding. Used by one step only, so it calls the api/ service directly.
 */
export function useVehicleCatalog(year: number | null, make: string) {
  const [years, setYears] = useState<ModelYears | null>(null);
  const [makes, setMakes] = useState<string[]>([]);
  const [models, setModels] = useState<string[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);

  useEffect(() => {
    unwrap(getModelYears()).then(setYears).catch(() => setYears(null));
  }, []);

  useEffect(() => {
    if (!year) return;
    let cancelled = false;
    unwrap(getMakes(year))
      .then((found) => !cancelled && setMakes(found.map((m) => m.name)))
      .catch(() => !cancelled && setMakes([]));
    return () => {
      cancelled = true;
    };
  }, [year]);

  useEffect(() => {
    if (!year || !make) return;
    let cancelled = false;
    // Loading flag for the model list while vPIC answers (can take a second the first time).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoadingModels(true);
    unwrap(getModels(make, year))
      .then((found) => !cancelled && setModels(found.map((m) => m.name)))
      .catch(() => !cancelled && setModels([]))
      .finally(() => !cancelled && setLoadingModels(false));
    return () => {
      cancelled = true;
    };
  }, [year, make]);

  const yearOptions = years
    ? Array.from({ length: years.to - years.from + 1 }, (_, index) => years.to - index)
    : [];

  return {
    yearOptions,
    makes: year ? makes : [],
    models: year && make ? models : [],
    loadingModels,
    decode: (vin: string): Promise<VinDecoding> => unwrap(decodeVin(vin)),
  };
}
