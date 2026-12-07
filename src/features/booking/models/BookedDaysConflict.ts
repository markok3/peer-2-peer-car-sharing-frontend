import type { Booking } from "./Booking";

/** The host tried to block days that trips hold. */
export type BookedDaysConflict = {
  firstDay: string;
  lastDay: string;
  /** The trips in the way; empty when they are outside the loaded months (then `message` says which days). */
  trips: Booking[];
  message: string | null;
};

/** The days the host chose to block, from the block form. */
export type BlockValues = { firstDay: string; lastDay: string; note: string };

/** Open requests that blocking `values` would decline; the host confirms first. */
export type RequestsConflict = { values: BlockValues; requests: Booking[] };
