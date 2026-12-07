/** The reactions the backend accepts (`Reaction.ALLOWED`), in the order the picker shows them. */
export const REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"] as const;

/** Max characters of a message (backend `Conversation.MAX_TEXT`). */
export const MAX_MESSAGE_LENGTH = 2000;

/** Max photos in one message (backend `Message.MAX_PHOTOS`). */
export const MAX_MESSAGE_PHOTOS = 10;

/** The image types Media accepts. */
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Messages per history page. */
export const PAGE_SIZE = 30;
