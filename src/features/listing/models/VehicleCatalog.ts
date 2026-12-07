/** Backend `ModelYearsResponse` (vehicle catalog): the model years that can be listed (at most 20 years old). */
export type ModelYears = { from: number; to: number };

/** Backend `VinDecodingResponse`: what the catalog could read from a VIN. Everything but `vin` may be null. */
export type VinDecoding = {
  vin: string;
  make: string | null;
  model: string | null;
  year: number | null;
  /** The VIN belongs to a car older than the cars that can be listed. */
  yearOutOfRange: boolean;
  bodyClass: string | null;
  fuelType: string | null;
  transmission: string | null;
  doors: number | null;
  seats: number | null;
  source: "VPIC" | "WMI" | "NONE";
};
