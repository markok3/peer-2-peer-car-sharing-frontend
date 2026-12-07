// Public API of the messaging feature (backend module `messaging`): the renter and host chat. Conversations open when
// a booking is made; the inbox lives at /inbox (renters) and /host/messages (hosts).
export { ConversationPanel } from "./components/ConversationPanel";
export { InboxPlaceholder } from "./components/InboxPlaceholder";
export { MessageCounterpartButton } from "./components/MessageCounterpartButton";
export { MessagingLayout } from "./components/MessagingLayout";
export { MessagingLive } from "./components/MessagingLive";
export { UnreadMessagesBadge, UnreadMessagesDot } from "./components/UnreadMessagesBadge";
export { useUnreadMessages } from "./hooks/useUnreadMessages";
export { ChatSkeleton } from "./components/MessagingSkeletons";
export { OpenConversationWith } from "./components/OpenConversationWith";
export type { MessagingSide } from "./models/messagingSide";
export { messagingReducer } from "./store/messagingSlice";
