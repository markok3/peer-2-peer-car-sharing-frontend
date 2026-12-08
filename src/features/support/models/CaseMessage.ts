/** Who wrote a message: me (the requester), a support agent, or the system ("Solved", "Reopened"). */
export type CaseAuthor = "REQUESTER" | "AGENT" | "SYSTEM";

/**
 * A photo in a case's thread (backend `CasePhotoResponse`): PROCESSING until Support has Media's answer (the thread is
 * read again every few seconds), READY with its URLs, or REJECTED (never shown).
 */
export type CasePhoto = {
  imageId: string;
  status: "PROCESSING" | "READY" | "REJECTED";
  thumbnailUrl: string | null;
  largeUrl: string | null;
};

/** A message in a case's thread (backend `CaseMessageResponse`); internal notes never reach the requester. */
export type CaseMessage = {
  id: string;
  sequence: number;
  author: CaseAuthor;
  /** An agent's first name, my own name, or null for system lines. */
  authorName: string | null;
  /** Null for a message of photos only. */
  text: string | null;
  writtenAt: string;
  photos: CasePhoto[];
};

/** A page of the thread, oldest to newest (backend `CaseMessagePageResponse`). */
export type CaseMessagePage = { messages: CaseMessage[]; hasMore: boolean; oldestSequence: number | null };

/** Adds messages to a thread in order, without duplicates (polling may return some again). */
export function mergeMessages(current: CaseMessage[], incoming: CaseMessage[]): CaseMessage[] {
  const bySequence = new Map(current.map((message) => [message.sequence, message]));
  incoming.forEach((message) => bySequence.set(message.sequence, message));
  return [...bySequence.values()].sort((a, b) => a.sequence - b.sequence);
}
