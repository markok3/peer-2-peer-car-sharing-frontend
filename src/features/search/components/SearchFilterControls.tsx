"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { vehicleTypeLabels, type FuelType, type Transmission, type VehicleType } from "@/features/listing";
import { formatPrice } from "@/lib/format";
import { popularMakes } from "../data/browseDirectory";
import { PRICE_MAX, PRICE_MIN, sortLabels, type SortOption } from "../models/SearchFilters";

// Filter inputs shared by the filter chip popovers and the "All filters" sheet.

export function SortFilter({ value, onChange }: { value: SortOption; onChange: (value: SortOption) => void }) {
  return (
    <RadioGroup value={value} onValueChange={(next) => onChange(next as SortOption)} className="gap-3">
      {(Object.keys(sortLabels) as SortOption[]).map((option) => (
        <div key={option} className="flex items-center gap-3">
          <RadioGroupItem value={option} id={`sort-${option}`} />
          <Label htmlFor={`sort-${option}`} className="font-normal">
            {sortLabels[option]}
          </Label>
        </div>
      ))}
    </RadioGroup>
  );
}

export function formatPriceRange([min, max]: [number, number]) {
  return `${formatPrice(min)} – ${formatPrice(max)}${max >= PRICE_MAX ? "+" : ""}`;
}

export function PriceFilter({
  value,
  onChange,
}: {
  value: [number, number];
  onChange: (value: [number, number]) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-body-sm text-muted-foreground">
        Price per day: <span className="font-semibold text-foreground tabular-nums">{formatPriceRange(value)}</span>
      </p>
      <Slider
        min={PRICE_MIN}
        max={PRICE_MAX}
        step={5}
        minStepsBetweenThumbs={1}
        value={value}
        onValueChange={(next) => onChange([next[0], next[1]])}
        aria-label="Price per day"
      />
    </div>
  );
}

export function VehicleTypeFilter({
  value,
  onChange,
}: {
  value: VehicleType[];
  onChange: (value: VehicleType[]) => void;
}) {
  return (
    <ToggleGroup
      type="multiple"
      variant="outline"
      spacing={2}
      value={value}
      onValueChange={(next) => onChange(next as VehicleType[])}
      className="flex-wrap"
    >
      {(Object.keys(vehicleTypeLabels) as VehicleType[]).map((type) => (
        <ToggleGroupItem key={type} value={type} className="rounded-full px-4">
          {vehicleTypeLabels[type]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function SeatsFilter({ value, onChange }: { value: number | null; onChange: (value: number | null) => void }) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      spacing={2}
      value={value ? String(value) : "any"}
      onValueChange={(next) => onChange(!next || next === "any" ? null : Number(next))}
    >
      {["any", "4", "5", "7"].map((seats) => (
        <ToggleGroupItem key={seats} value={seats} className="rounded-full px-4">
          {seats === "any" ? "Any" : `${seats}+`}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

function CheckboxList<T extends string>({
  idPrefix,
  options,
  value,
  onChange,
  labels,
}: {
  idPrefix: string;
  options: readonly T[];
  value: T[];
  onChange: (value: T[]) => void;
  labels?: Partial<Record<T, string>>;
}) {
  const toggle = (option: T, checked: boolean) =>
    onChange(checked ? [...value, option] : value.filter((item) => item !== option));

  return (
    <div className="grid grid-cols-2 gap-3">
      {options.map((option) => (
        <div key={option} className="flex items-center gap-3">
          <Checkbox
            id={`${idPrefix}-${option}`}
            checked={value.includes(option)}
            onCheckedChange={(checked) => toggle(option, checked === true)}
          />
          <Label htmlFor={`${idPrefix}-${option}`} className="font-normal">
            {labels?.[option] ?? option}
          </Label>
        </div>
      ))}
    </div>
  );
}

export function MakeFilter({ value, onChange, idPrefix = "make" }: { value: string[]; onChange: (value: string[]) => void; idPrefix?: string }) {
  return <CheckboxList idPrefix={idPrefix} options={popularMakes} value={value} onChange={onChange} />;
}

const fuelOptions: FuelType[] = ["electric", "hybrid", "petrol", "diesel"];
const fuelLabels: Record<FuelType, string> = { electric: "Electric", hybrid: "Hybrid", petrol: "Petrol", diesel: "Diesel" };

export function FuelFilter({ value, onChange }: { value: FuelType[]; onChange: (value: FuelType[]) => void }) {
  return <CheckboxList idPrefix="fuel" options={fuelOptions} value={value} onChange={onChange} labels={fuelLabels} />;
}

export function TransmissionFilter({
  value,
  onChange,
}: {
  value: Transmission | "any";
  onChange: (value: Transmission | "any") => void;
}) {
  return (
    <RadioGroup
      value={value}
      onValueChange={(next) => onChange(next as Transmission | "any")}
      className="flex gap-6"
    >
      {(["any", "automatic", "manual"] as const).map((option) => (
        <div key={option} className="flex items-center gap-2">
          <RadioGroupItem value={option} id={`transmission-${option}`} />
          <Label htmlFor={`transmission-${option}`} className="font-normal">
            {option === "any" ? "All" : option === "automatic" ? "Automatic" : "Manual"}
          </Label>
        </div>
      ))}
    </RadioGroup>
  );
}
