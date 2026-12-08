import type { CaseMessage } from "./CaseMessage";

/** One row of a request's thread, as the trip chat shows it: a day separator or a message. */
export type CaseThreadItem =
  | { type: "day"; key: string; day: string }
  | {
      type: "message";
      key: string;
      message: CaseMessage;
      /** Follows a message from the same author: less space above, no avatar or name. */
      continued: boolean;
      /** Show the time (only under the last message of a burst written in the same minute). */
      showMeta: boolean;
    };

const minuteOf = (iso: string) => iso.slice(0, 16);

const dayOf = (iso: string) => {
  const date = new Date(iso);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
};

/** Messages grouped like the trip chat: a separator per day, bursts by the same author (one agent counts as one). */
export function caseThreadItems(messages: CaseMessage[]): CaseThreadItem[] {
  const items: CaseThreadItem[] = [];
  let lastDay: string | null = null;
  let lastAuthor: string | null = null;
  for (const message of messages) {
    const day = dayOf(message.writtenAt);
    if (day !== lastDay) {
      items.push({ type: "day", key: `day-${day}`, day: message.writtenAt });
      lastDay = day;
      lastAuthor = null;
    }
    const author = message.author === "SYSTEM" ? null : `${message.author}:${message.authorName ?? ""}`;
    items.push({
      type: "message",
      key: message.id,
      message,
      continued: author !== null && author === lastAuthor,
      showMeta: true,
    });
    lastAuthor = author;
  }
  items.forEach((item, index) => {
    const next = items[index + 1];
    if (item.type === "message" && next?.type === "message" && next.continued) {
      item.showMeta = minuteOf(next.message.writtenAt) !== minuteOf(item.message.writtenAt);
    }
  });
  return items;
}
