"use client";

import { useMemo, type ComponentProps } from "react";
import type { DateRange as DayRange } from "react-day-picker";
import { Calendar, CalendarDayButton } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import type { HostCalendar } from "../models/HostCalendar";
import { calendarBarToneClassNames, dayBar, isoDay, isPastFreeOrBlocked } from "../models/hostCalendarDays";

type HostCalendarMonthProps = {
  calendar: HostCalendar | null;
  /** The car's daily price, written under each free day. */
  price: string | null;
  month: Date;
  onMonthChange: (month: Date) => void;
  selected: DayRange | undefined;
  onSelect: (range: DayRange | undefined) => void;
  today: string;
};

type DayButtonProps = ComponentProps<typeof CalendarDayButton>;

/**
 * One month of the host calendar as a grid of large days (Airbnb's and Turo's host calendars): the day, the daily
 * price on free days, and trips, requests and blocks as bars joined across their days, with the renter's name. It is
 * shadcn's Calendar (range mode) with its own grid styling and day button, so it fills the width it is given: about
 * 48px a day on phones, 100px and more on desktops.
 */
export function HostCalendarMonth({
  calendar,
  price,
  month,
  onMonthChange,
  selected,
  onSelect,
  today,
}: HostCalendarMonthProps) {
  const components = useMemo(
    () => ({
      DayButton: ({ children, className, ...props }: DayButtonProps) => {
        const outside = Boolean(props.modifiers.outside);
        const bar = calendar && !outside ? dayBar(calendar, isoDay(props.day.date)) : null;
        // The name shows where the bar starts and again at the start of each week row it continues on.
        const labelled = bar && (bar.starts || props.day.date.getDay() === 0);
        const showsPrice = price && !outside && (!bar || bar.tone === "pending");
        return (
          <CalendarDayButton
            {...props}
            className={cn(
              "relative aspect-auto h-16 min-w-0 flex-col items-stretch justify-start gap-1 rounded-none p-1 text-left sm:h-24 sm:p-2",
              "hover:bg-muted/60 dark:hover:bg-muted/40",
              "data-[selected-single=true]:bg-primary-soft data-[selected-single=true]:text-foreground data-[selected-single=true]:ring-2 data-[selected-single=true]:ring-primary data-[selected-single=true]:ring-inset",
              "data-[range-start=true]:rounded-none data-[range-start=true]:bg-primary-soft data-[range-start=true]:text-foreground data-[range-start=true]:ring-2 data-[range-start=true]:ring-primary data-[range-start=true]:ring-inset",
              "data-[range-end=true]:rounded-none data-[range-end=true]:bg-primary-soft data-[range-end=true]:text-foreground data-[range-end=true]:ring-2 data-[range-end=true]:ring-primary data-[range-end=true]:ring-inset",
              "data-[range-middle=true]:bg-primary-soft/60 data-[range-middle=true]:text-foreground",
              className,
            )}
          >
            <div className="flex items-center justify-between gap-1">
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full text-body-sm tabular-nums",
                  props.modifiers.today && "bg-primary font-semibold text-primary-foreground",
                  bar?.tone === "blocked" && "line-through",
                )}
              >
                {children}
              </span>
            </div>
            {showsPrice && (
              <div className="truncate text-[0.625rem] text-muted-foreground tabular-nums sm:text-caption">{price}</div>
            )}
            {bar && (
              <div
                className={cn(
                  "absolute bottom-1.5 flex h-1.5 items-center overflow-hidden sm:bottom-2 sm:h-6",
                  calendarBarToneClassNames[bar.tone],
                  bar.starts ? "left-1 rounded-l-full sm:left-1.5 sm:pl-2.5" : "-left-px sm:pl-1",
                  bar.ends ? "right-1 rounded-r-full sm:right-1.5" : "-right-px",
                )}
              >
                {labelled && <span className="hidden truncate text-caption font-medium sm:inline">{bar.label}</span>}
              </div>
            )}
          </CalendarDayButton>
        );
      },
    }),
    [calendar, price],
  );

  return (
    <Calendar
      mode="range"
      month={month}
      onMonthChange={onMonthChange}
      selected={selected}
      onSelect={onSelect}
      hideNavigation
      disabled={(day) => calendar !== null && isPastFreeOrBlocked(calendar, isoDay(day), today)}
      className="w-full p-0 [--cell-size:--spacing(9)]"
      classNames={{
        root: "w-full",
        months: "flex w-full flex-col",
        month: "flex w-full flex-col",
        // The card header shows the month and the arrows; the caption stays for screen readers.
        month_caption: "sr-only",
        month_grid: "w-full border-separate border-spacing-0 overflow-hidden rounded-lg border",
        weekdays: "flex bg-muted/40",
        weekday: "flex-1 py-2 text-caption font-medium text-muted-foreground select-none",
        week: "flex w-full",
        day: "group/day relative min-w-0 flex-1 border-t border-l p-0 select-none first:border-l-0",
        range_start: "",
        range_middle: "",
        range_end: "",
        today: "",
        outside: "bg-muted/30 text-muted-foreground",
        disabled: "text-muted-foreground [&>button]:opacity-50",
      }}
      components={components}
    />
  );
}
