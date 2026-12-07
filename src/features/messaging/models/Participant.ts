import type { ParticipantRole } from "./ParticipantRole";

/** Backend `ParticipantResponse`: the other side of a conversation, with presence and their read marker. */
export type Participant = {
  role: ParticipantRole;
  accountId: string;
  /** "Ana P." */
  name: string;
  online: boolean;
  /** ISO instant; null while online or unknown. */
  lastSeenAt: string | null;
  /** My messages up to this sequence are read by them. */
  lastReadSequence: number;
  /** Their profile photo's thumbnail; null when they have none (renters always). */
  photoUrl: string | null;
};
