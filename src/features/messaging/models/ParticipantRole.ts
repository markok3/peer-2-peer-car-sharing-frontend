/** Backend `ParticipantRole`: which side of a conversation an account is on. */
export type ParticipantRole = "RENTER" | "HOST";

/** Backend `SenderRole`: who wrote a message; `SYSTEM` for booking notices. */
export type SenderRole = ParticipantRole | "SYSTEM";
