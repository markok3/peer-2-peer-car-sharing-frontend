/** Who wrote a message: me (the requester), a support agent, or the system ("Solved", "Reopened"). */
export type CaseAuthor = "REQUESTER" | "AGENT" | "SYSTEM";

/** A message in a case's thread (backend `CaseMessageResponse`); internal notes never reach the requester. */
export type CaseMessage = {
  id: string;
  sequence: number;
  author: CaseAuthor;
  /** An agent's first name, my own name, or null for system lines. */
  authorName: string | null;
  text: string;
  writtenAt: string;
};

/** A page of the thread, oldest to newest (backend `CaseMessagePageResponse`). */
export type CaseMessagePage = { messages: CaseMessage[]; hasMore: boolean; oldestSequence: number | null };

/** Adds messages to a thread in order, without duplicates (polling may return some again). */
export function mergeMessages(current: CaseMessage[], incoming: CaseMessage[]): CaseMessage[] {
  const bySequence = new Map(current.map((message) => [message.sequence, message]));
  incoming.forEach((message) => bySequence.set(message.sequence, message));
  return [...bySequence.values()].sort((a, b) => a.sequence - b.sequence);
}
