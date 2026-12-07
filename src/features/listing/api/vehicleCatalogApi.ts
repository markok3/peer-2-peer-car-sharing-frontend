"use server";

import { callApi } from "@/lib/api/serverApi";
import type { ModelYears, VinDecoding } from "../models/VehicleCatalog";

/** Makes, models, model years and VIN decoding (`/v1/vehicle-catalog`), backend module `vehiclecatalog`. */

export async function getModelYears() {
  return callApi<ModelYears>("/v1/vehicle-catalog/model-years");
}

export async function getMakes(year: number) {
  return callApi<{ name: string }[]>(`/v1/vehicle-catalog/makes?year=${year}`);
}

export async function getModels(make: string, year: number) {
  return callApi<{ name: string }[]>(
    `/v1/vehicle-catalog/models?make=${encodeURIComponent(make)}&year=${year}`,
  );
}

export async function decodeVin(vin: string) {
  return callApi<VinDecoding>(`/v1/vehicle-catalog/vins/${encodeURIComponent(vin)}`);
}
