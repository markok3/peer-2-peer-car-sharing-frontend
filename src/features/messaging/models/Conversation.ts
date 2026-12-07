import type { Participant } from "./Participant";
import type { ParticipantRole, SenderRole } from "./ParticipantRole";
import type { TripReference } from "./TripReference";

/** Backend `ConversationResponse`: a conversation as the logged-in renter or host sees it. */
export type Conversation = {
  id: string;
  myRole: ParticipantRole;
  counterpart: Participant;
  myLastReadSequence: number;
  /** The newest message's sequence. */
  lastSequence: number;
  unreadCount: number;
  lastMessagePreview: string | null;
  lastMessageSender: SenderRole | null;
  /** ISO instant: the inbox's order. */
  lastActivityAt: string;
  latestTrip: TripReference | null;
  trips: TripReference[];
};
