import type { CaseAuthor } from "./CaseMessage";
import type { CaseStatus } from "./CaseStatus";
import type { CaseTopic } from "./CaseTopic";
import type { CaseTrip } from "./CaseTrip";
import type { Satisfaction } from "./Satisfaction";

/** One of my support requests (backend `CaseResponse`). */
export type SupportCase = {
  id: string;
  topic: CaseTopic;
  subject: string;
  status: CaseStatus;
  trip: CaseTrip | null;
  /** The car the case is about (hosts, support v6). */
  listing: { listingId: string; carName: string | null } | null;
  /** The first name of the agent on it, once one is. */
  agentFirstName: string | null;
  lastPreview: string | null;
  lastAuthor: CaseAuthor | null;
  lastActivityAt: string;
  openedAt: string;
  solvedAt: string | null;
  closedAt: string | null;
  /** The latest message's sequence. */
  lastSequence: number;
  lastReadSequence: number;
  /** An agent replied and I haven't read it. */
  unread: boolean;
  canReply: boolean;
  canRate: boolean;
  satisfaction: Satisfaction | null;
};
