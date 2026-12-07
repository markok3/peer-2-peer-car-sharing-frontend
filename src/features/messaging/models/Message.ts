import type { ParticipantRole, SenderRole } from "./ParticipantRole";

export type Reaction = { role: ParticipantRole; emoji: string };

/** Backend `MessageResponse`: a participant's text, or a system notice in my own wording. */
export type Message = {
  id: string;
  conversationId: string;
  /** 1, 2, 3... in the conversation: the history cursor and what read markers point at. */
  sequence: number;
  senderRole: SenderRole;
  kind: "TEXT" | "NOTICE";
  noticeKind: string | null;
  text: string;
  bookingId: string | null;
  /** ISO instant. */
  sentAt: string;
  reactions: Reaction[];
};

/** A message I am sending: shown at once, replaced by the real one when the API answers. */
export type PendingMessage = {
  tempId: string;
  conversationId: string;
  text: string;
  sentAt: string;
  failed: boolean;
};
