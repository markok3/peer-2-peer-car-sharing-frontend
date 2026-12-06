"use client";

import { CalendarDays } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { timeSlots } from "../data/browseDirectory";

type SearchDateTimeFieldProps = {
  label: string;
  /** Which end of the range this field shows. */
  edge: "from" | "to";
  dates: DateRange | undefined;
  onDatesChange: (dates: DateRange | undefined) => void;
  time: string;
  onTimeChange: (time: string) => void;
  compact?: boolean;
};

/** "From" or "Until" segment of the search bar: a date (range calendar in a popover) and a time. */
export function SearchDateTimeField({
  label,
  edge,
  dates,
  onDatesChange,
  time,
  onTimeChange,
  compact = false,
}: SearchDateTimeFieldProps) {
  const date = edge === "from" ? dates?.from : dates?.to;

  return (
    <div className={cn("flex min-w-0 flex-col", compact ? "shrink-0 px-3" : "gap-0.5 px-5 py-2")}>
      {!compact && <span className="text-caption text-muted-foreground">{label}</span>}
      <div className="flex items-center gap-1">
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label={`${label} date`}
              className={cn(
                "flex cursor-pointer items-center gap-1.5 rounded-sm text-left whitespace-nowrap outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                compact ? "text-body-sm" : "text-body",
                !date && "text-muted-foreground",
              )}
            >
              {!compact && <CalendarDays className="size-4 text-muted-foreground" />}
              {date ? formatShortDate(date) : compact ? label : "Add date"}
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar mode="range" numberOfMonths={2} selected={dates} onSelect={onDatesChange} />
          </PopoverContent>
        </Popover>
        {!compact && (
          <Select value={time} onValueChange={onTimeChange}>
            <SelectTrigger
              size="sm"
              aria-label={`${label} time`}
              className="border-none px-2 shadow-none dark:bg-transparent"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {timeSlots.map((slot) => (
                <SelectItem key={slot} value={slot}>
                  {slot}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
    </div>
  );
}
