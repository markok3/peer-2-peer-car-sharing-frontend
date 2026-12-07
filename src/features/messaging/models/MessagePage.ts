import type { Message } from "./Message";

/** Backend `MessagePageResponse`: one page of history, oldest to newest. */
export type MessagePage = {
  messages: Message[];
  hasMore: boolean;
  /** Pass as `before` for the page above; null when the page is empty. */
  oldestSequence: number | null;
};
