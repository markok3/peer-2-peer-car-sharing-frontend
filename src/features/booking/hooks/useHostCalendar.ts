"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { addMonths, isSameMonth, startOfMonth } from "date-fns";
import type { DateRange as DayRange } from "react-day-picker";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { isApiError } from "@/lib/api/apiResult";
import type { BlockValues, BookedDaysConflict, RequestsConflict } from "../models/BookedDaysConflict";
import { contentOf, dayAfter, isoDay, requestsFor, tripsHolding } from "../models/hostCalendarDays";
import { todayIso } from "../models/tripDates";
import {
  selectBookingErrorMessage,
  selectBookingSaving,
  selectHostCalendar,
  selectHostCalendarStatus,
  selectHostCars,
  selectHostCarsStatus,
} from "../store/bookingSelectors";
import { clearBookingError } from "../store/bookingSlice";
import { blockDates, loadHostCalendar, loadHostCars, unblockDates } from "../store/bookingThunks";

/**
 * The host calendar shows one month and loads it with the next, so a range picked across the turn of the month is
 * checked against the trips and requests in both.
 */
const MONTHS_LOADED = 2;

/**
 * The host calendar (/host/calendar?car=<listingId>): the host's cars, one car's month with trips, requests and
 * blocks, the days the host selects, and blocking or unblocking them. Days a trip holds can't be blocked: the hook
 * then reports the trips in the way (`bookedConflict`), so the host can open or cancel them.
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
  const [bookedConflict, setBookedConflict] = useState<BookedDaysConflict | null>(null);
  const [requestsConflict, setRequestsConflict] = useState<RequestsConflict | null>(null);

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

  /** See `block` in the result. */
  const block = useCallback(
    async (values: BlockValues, options: { declineRequests?: boolean } = {}) => {
      if (!carId) return false;
      const inTheWay = calendar ? tripsHolding(calendar, values.firstDay, values.lastDay) : [];
      if (inTheWay.length > 0) {
        setBookedConflict({ firstDay: values.firstDay, lastDay: values.lastDay, trips: inTheWay, message: null });
        return false;
      }
      const asking = calendar ? requestsFor(calendar, values.firstDay, values.lastDay) : [];
      if (asking.length > 0 && !options.declineRequests) {
        setRequestsConflict({ values, requests: asking });
        return false;
      }
      try {
        await dispatch(
          blockDates({
            listingId: carId,
            request: { startDate: values.firstDay, endDate: dayAfter(values.lastDay), note: values.note.trim() || null },
          }),
        ).unwrap();
      } catch (error) {
        // A trip outside the loaded months (or booked a moment ago): the API says which days.
        if (!isApiError(error) || error.status !== 422 || !error.message.includes("is booked from")) throw error;
        dispatch(clearBookingError());
        const fresh = await dispatch(loadHostCalendar({ listingId: carId, from, to })).unwrap();
        setBookedConflict({
          firstDay: values.firstDay,
          lastDay: values.lastDay,
          trips: tripsHolding(fresh, values.firstDay, values.lastDay),
          message: error.message,
        });
        return false;
      }
      setSelected(undefined);
      await reload();
      return true;
    },
    [dispatch, carId, calendar, from, to, reload],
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
    previousMonth: useCallback(() => setMonth((current) => addMonths(current, -1)), []),
    nextMonth: useCallback(() => setMonth((current) => addMonths(current, 1)), []),
    goToToday: useCallback(() => setMonth(startOfMonth(new Date())), []),
    showsThisMonth: isSameMonth(month, new Date()),
    selected,
    setSelected,
    clearSelection: useCallback(() => setSelected(undefined), []),
    selection: firstDay && lastDay ? { firstDay, lastDay, content } : null,
    today: todayIso(),
    saving,
    errorMessage,
    retryCars: useCallback(() => dispatch(loadHostCars()), [dispatch]),
    /** The trips in the way of the last block the host tried, or null. */
    bookedConflict,
    closeBookedConflict: useCallback(() => setBookedConflict(null), []),
    /**
     * Blocks the selected days (both ends included) and resolves true; resolves false without blocking when a trip
     * holds some of them (then `bookedConflict` lists the trips) or when open requests ask for them and the host
     * hasn't confirmed declining them yet (then `requestsConflict` lists the requests).
     */
    block,
    /** Open requests that blocking the last chosen days would decline, waiting for the host to confirm, or null. */
    requestsConflict,
    closeRequestsConflict: useCallback(() => setRequestsConflict(null), []),
    /** The host confirmed: block the days and decline the overlapping requests (their renters are told). */
    confirmBlockOverRequests: useCallback(async () => {
      if (!requestsConflict) return false;
      const blocked = await block(requestsConflict.values, { declineRequests: true });
      setRequestsConflict(null);
      return blocked;
    }, [block, requestsConflict]),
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
