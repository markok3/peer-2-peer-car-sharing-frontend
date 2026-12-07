import { format, parseISO } from "date-fns";

/** "3 Dec 2026" for an ISO instant. */
export const formatDamageDate = (instant: string) => format(parseISO(instant), "d MMM yyyy");
