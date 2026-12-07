"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import { CalendarIcon } from "lucide-react";
import type { Matcher } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type DatePickerProps = {
  id?: string;
  /** yyyy-MM-dd, or "" when nothing is chosen. */
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  /** First and last month the dropdowns offer. */
  startMonth: Date;
  endMonth: Date;
  /** The month shown when nothing is chosen yet. */
  defaultMonth?: Date;
  invalid?: boolean;
  disabled?: boolean;
  /** Days that cannot be picked (react-day-picker matchers), e.g. `{ before: earliestStart }`. */
  disabledDays?: Matcher | Matcher[];
};

/**
 * shadcn's date picker pattern (Popover + Calendar with month and year dropdowns) for React Hook Form fields that
 * hold a yyyy-MM-dd string.
 */
export function DatePicker({
  id,
  value,
  onChange,
  onBlur,
  placeholder = "Pick a date",
  startMonth,
  endMonth,
  defaultMonth,
  invalid,
  disabled,
  disabledDays,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const selected = value ? parseISO(value) : undefined;
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) onBlur?.();
      }}
    >
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          aria-invalid={invalid || undefined}
          className={cn("w-full min-w-0 justify-between font-normal", !selected && "text-muted-foreground")}
        >
          <span className="truncate">{selected ? format(selected, "d MMM yyyy") : placeholder}</span>
          <CalendarIcon className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto overflow-hidden p-0" align="start">
        <Calendar
          mode="single"
          captionLayout="dropdown"
          selected={selected}
          defaultMonth={selected ?? defaultMonth}
          startMonth={startMonth}
          endMonth={endMonth}
          disabled={disabledDays}
          onSelect={(date) => {
            onChange(date ? format(date, "yyyy-MM-dd") : "");
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
