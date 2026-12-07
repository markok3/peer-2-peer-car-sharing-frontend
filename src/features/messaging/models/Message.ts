import type { AttachedPhoto, MessagePhoto } from "./MessagePhoto";
import type { ParticipantRole, SenderRole } from "./ParticipantRole";

export type Reaction = { role: ParticipantRole; emoji: string };

/** Backend `MessageResponse`: a participant's text and/or photos, or a system notice in my own wording. */
export type Message = {
  id: string;
  conversationId: string;
  /** 1, 2, 3... in the conversation: the history cursor and what read markers point at. */
  sequence: number;
  senderRole: SenderRole;
  kind: "TEXT" | "NOTICE";
  noticeKind: string | null;
  /** Empty for a message with photos only. */
  text: string;
  /** The sender's photos, in order; empty for notices. */
  photos: MessagePhoto[];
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
  photos: AttachedPhoto[];
  sentAt: string;
  failed: boolean;
};
