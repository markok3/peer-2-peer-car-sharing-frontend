import { format, isSameYear, isToday, isYesterday } from "date-fns";

/** "14:32" today, "Tue 8 Dec" this year, "8 Dec 2025" before: for lists and message times. */
export function formatCaseTime(iso: string, locale = "en-GB"): string {
  const date = new Date(iso);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(date);
  }
  if (date.getFullYear() === now.getFullYear()) {
    return new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short" }).format(date);
  }
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }).format(date);
}

/** "14:05": when a message in a request's thread was written (the day is on the separator above it). */
export const formatCaseMessageTime = (iso: string) => format(new Date(iso), "HH:mm");

/** The day separator in a request's thread: "Today", "Yesterday", "Mon 7 Dec" or "7 Dec 2025" (as in trip chats). */
export function formatCaseDay(iso: string, now = new Date()): string {
  const date = new Date(iso);
  if (isToday(date)) {
    return "Today";
  }
  if (isYesterday(date)) {
    return "Yesterday";
  }
  return isSameYear(date, now) ? format(date, "EEE d MMM") : format(date, "d MMM yyyy");
}

/** "12 – 15 Dec": a trip's days in the request's header. */
export function formatCaseTripDays(startDate: string, endDate: string): string {
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  return start.getMonth() === end.getMonth()
    ? `${format(start, "d")} – ${format(end, "d MMM")}`
    : `${format(start, "d MMM")} – ${format(end, "d MMM")}`;
}
