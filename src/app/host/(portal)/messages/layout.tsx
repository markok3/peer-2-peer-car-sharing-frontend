import type { Metadata } from "next";
import { MessagesInbox } from "@/components/inbox/MessagesInbox";

export const metadata: Metadata = {
  title: "Messages",
};

/**
 * The host's inbox: chats with renters (opened by bookings) and support requests. The list stays while conversations
 * change.
 */
export default function HostMessagesLayout({ children }: LayoutProps<"/host/messages">) {
  return (
    <MessagesInbox side="host" className="h-[calc(100dvh-6rem)] sm:h-[calc(100dvh-7rem)] lg:h-[calc(100dvh-8rem)]">
      {children}
    </MessagesInbox>
  );
}
