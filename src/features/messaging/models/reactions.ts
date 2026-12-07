/** The reactions the backend accepts (`Reaction.ALLOWED`), in the order the picker shows them. */
export const REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"] as const;

/** Max characters of a message (backend `Conversation.MAX_TEXT`). */
export const MAX_MESSAGE_LENGTH = 2000;

/** Messages per history page. */
export const PAGE_SIZE = 30;
