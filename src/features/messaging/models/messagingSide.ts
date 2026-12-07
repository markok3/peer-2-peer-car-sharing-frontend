/** Where the inbox lives on each side of the app: the renter site or the host portal. */
export type MessagingSide = "renter" | "host";

export const inboxPath = (side: MessagingSide) => (side === "renter" ? "/inbox" : "/host/messages");

export const conversationPath = (side: MessagingSide, conversationId: string) =>
  `${inboxPath(side)}/${conversationId}`;
