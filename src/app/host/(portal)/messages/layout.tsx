import type { Metadata } from "next";
import { MessagingLayout } from "@/features/messaging";

export const metadata: Metadata = {
  title: "Messages",
};

/** The host's inbox: chats with renters, opened by bookings. The list stays while conversations change. */
export default function HostMessagesLayout({ children }: LayoutProps<"/host/messages">) {
  return (
    <MessagingLayout side="host" className="h-[calc(100dvh-6rem)] sm:h-[calc(100dvh-7rem)] lg:h-[calc(100dvh-8rem)]">
      {children}
    </MessagingLayout>
  );
}
