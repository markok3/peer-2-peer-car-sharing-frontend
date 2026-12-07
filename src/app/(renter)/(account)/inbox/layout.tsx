import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MessagingLayout } from "@/features/messaging";

export const metadata: Metadata = {
  title: "Messages",
};

/** The renter's inbox: chats with hosts, opened by bookings. The list stays while conversations change. */
export default function InboxLayout({ children }: LayoutProps<"/inbox">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-0 sm:px-6 sm:py-6 lg:px-8">
        <MessagingLayout side="renter" className="h-[calc(100dvh-4rem)] rounded-none border-x-0 sm:h-[calc(100dvh-7rem)] sm:rounded-xl sm:border-x">
          {children}
        </MessagingLayout>
      </main>
    </>
  );
}
