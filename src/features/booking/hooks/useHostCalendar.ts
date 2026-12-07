"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { addMonths, startOfMonth } from "date-fns";
import type { DateRange as DayRange } from "react-day-picker";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { contentOf, dayAfter, isoDay } from "../models/hostCalendarDays";
import { todayIso } from "../models/tripDates";
import {
  selectBookingErrorMessage,
  selectBookingSaving,
  selectHostCalendar,
  selectHostCalendarStatus,
  selectHostCars,
  selectHostCarsStatus,
} from "../store/bookingSelectors";
import { blockDates, loadHostCalendar, loadHostCars, unblockDates } from "../store/bookingThunks";

/** The host calendar shows two months on wide screens and loads them together. */
const MONTHS_LOADED = 2;

/**
 * The host calendar (/host/calendar?car=<listingId>): the host's cars, one car's month with trips, requests and
 * blocks, the days the host selects, and blocking or unblocking them.
 */
export function useHostCalendar() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const cars = useAppSelector(selectHostCars);
  const carsStatus = useAppSelector(selectHostCarsStatus);
  const calendar = useAppSelector(selectHostCalendar);
  const calendarStatus = useAppSelector(selectHostCalendarStatus);
  const saving = useAppSelector(selectBookingSaving);
  const errorMessage = useAppSelector(selectBookingErrorMessage);

  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState<DayRange | undefined>();

  useEffect(() => {
    dispatch(loadHostCars());
  }, [dispatch]);

  const requestedCar = searchParams.get("car");
  const carId = useMemo(() => {
    if (!cars || cars.length === 0) return null;
    return cars.find((car) => car.listingId === requestedCar)?.listingId ?? cars[0].listingId;
  }, [cars, requestedCar]);

  const from = isoDay(month);
  const to = isoDay(addMonths(month, MONTHS_LOADED));
  const reload = useCallback(() => {
    if (carId) return dispatch(loadHostCalendar({ listingId: carId, from, to }));
  }, [dispatch, carId, from, to]);

  useEffect(() => {
    reload();
  }, [reload]);

  const selectCar = useCallback(
    (listingId: string) => {
      setSelected(undefined);
      router.replace(`${pathname}?car=${encodeURIComponent(listingId)}`, { scroll: false });
    },
    [router, pathname],
  );

  const firstDay = selected?.from ? isoDay(selected.from) : null;
  const lastDay = selected?.to ? isoDay(selected.to) : firstDay;
  const content = calendar && firstDay ? contentOf(calendar, firstDay) : null;

  return {
    cars,
    carsLoading: carsStatus === "idle" || carsStatus === "loading",
    carsFailed: carsStatus === "failed",
    carId,
    car: cars?.find((car) => car.listingId === carId) ?? null,
    selectCar,
    calendar: calendar?.listingId === carId ? calendar : null,
    calendarLoading: calendarStatus === "loading" || calendarStatus === "idle",
    month,
    setMonth,
    selected,
    setSelected,
    clearSelection: useCallback(() => setSelected(undefined), []),
    selection: firstDay && lastDay ? { firstDay, lastDay, content } : null,
    today: todayIso(),
    saving,
    errorMessage,
    retryCars: useCallback(() => dispatch(loadHostCars()), [dispatch]),
    /** Blocks the selected days (both ends included). */
    block: useCallback(
      async (values: { firstDay: string; lastDay: string; note: string }) => {
        if (!carId) return;
        await dispatch(
          blockDates({
            listingId: carId,
            request: { startDate: values.firstDay, endDate: dayAfter(values.lastDay), note: values.note.trim() || null },
          }),
        ).unwrap();
        setSelected(undefined);
        await reload();
      },
      [dispatch, carId, reload],
    ),
    unblock: useCallback(
      async (blockId: string) => {
        if (!carId) return;
        await dispatch(unblockDates({ listingId: carId, blockId })).unwrap();
        setSelected(undefined);
        await reload();
      },
      [dispatch, carId, reload],
    ),
  };
}
