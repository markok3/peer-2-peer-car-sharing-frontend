import type { Conversation } from "./Conversation";
import type { Message } from "./Message";
import type { ParticipantRole } from "./ParticipantRole";

/** Backend `RealtimeTicketResponse`: a single-use ticket for the WebSocket CONNECT frame. */
export type RealtimeTicket = { ticket: string; expiresAt: string; destination: string };

export type ReadMarker = { conversationId: string; role: ParticipantRole; upToSequence: number };

export type PresenceUpdate = { role: ParticipantRole; accountId: string; online: boolean; lastSeenAt: string | null };

/** Backend `RealtimeEvent`: what the WebSocket pushes to `/user/queue/messaging`. */
export type RealtimeEvent =
  | { type: "MESSAGE_SENT"; conversationId: string; payload: Message }
  | { type: "REACTION_CHANGED"; conversationId: string; payload: Message }
  | { type: "MESSAGE_UPDATED"; conversationId: string; payload: Message }
  | { type: "CONVERSATION_READ"; conversationId: string; payload: ReadMarker }
  | { type: "PRESENCE_CHANGED"; conversationId: string; payload: PresenceUpdate }
  | { type: "CONVERSATION_STARTED"; conversationId: string; payload: Conversation };

export type ConnectionState = "idle" | "connecting" | "connected" | "reconnecting";
