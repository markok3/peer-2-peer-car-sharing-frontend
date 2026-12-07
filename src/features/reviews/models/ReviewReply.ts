/** The host's public reply under a renter's review (backend `ReplyResponse`). */
export type ReviewReply = {
  text: string;
  repliedAt: string;
  authorName: string;
};
