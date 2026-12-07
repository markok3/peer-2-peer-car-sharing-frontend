import type { Message } from "./Message";

/** The inbox line of a message, like the backend's: its text, or "📷 Photo" / "📷 3 photos" for photos only. */
export function messagePreview(message: Pick<Message, "text" | "photos">): string {
  const text = message.text.replace(/\s+/g, " ").trim();
  if (text.length > 0) {
    return text;
  }
  const count = message.photos.length;
  return count === 1 ? "📷 Photo" : `📷 ${count} photos`;
}
