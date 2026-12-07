import { differenceInMinutes, format, isSameDay, isSameYear, isToday, isYesterday } from "date-fns";

/** "14:05": when a message was sent. */
export const formatMessageTime = (iso: string) => format(new Date(iso), "HH:mm");

/** The day separator in a chat: "Today", "Yesterday", "Mon 7 Dec" or "7 Dec 2025". */
export function formatChatDay(iso: string, now = new Date()): string {
  const date = new Date(iso);
  if (isToday(date)) {
    return "Today";
  }
  if (isYesterday(date)) {
    return "Yesterday";
  }
  return isSameYear(date, now) ? format(date, "EEE d MMM") : format(date, "d MMM yyyy");
}

/** The time in the inbox: "14:05" today, "Yesterday", or "7 Dec". */
export function formatInboxTime(iso: string, now = new Date()): string {
  const date = new Date(iso);
  if (isSameDay(date, now)) {
    return format(date, "HH:mm");
  }
  if (isYesterday(date)) {
    return "Yesterday";
  }
  return isSameYear(date, now) ? format(date, "d MMM") : format(date, "d MMM yyyy");
}

/** Under a name in the chat header: "Online", "Last seen just now", "Last seen 12 min ago", "Last seen at 14:05"... */
export function formatPresence(online: boolean, lastSeenAt: string | null, now = new Date()): string {
  if (online) {
    return "Online";
  }
  if (!lastSeenAt) {
    return "Offline";
  }
  const seen = new Date(lastSeenAt);
  const minutes = differenceInMinutes(now, seen);
  if (minutes < 1) {
    return "Last seen just now";
  }
  if (minutes < 60) {
    return `Last seen ${minutes} min ago`;
  }
  if (isToday(seen)) {
    return `Last seen at ${format(seen, "HH:mm")}`;
  }
  if (isYesterday(seen)) {
    return `Last seen yesterday at ${format(seen, "HH:mm")}`;
  }
  return `Last seen on ${format(seen, "d MMM")}`;
}

/** "12 – 15 Dec": a trip's days in the chat header. */
export function formatTripDays(startDate: string | null, endDate: string | null): string | null {
  if (!startDate || !endDate) {
    return null;
  }
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  return start.getMonth() === end.getMonth()
    ? `${format(start, "d")} – ${format(end, "d MMM")}`
    : `${format(start, "d MMM")} – ${format(end, "d MMM")}`;
}

/** "AP" from "Ana P.". */
export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
