import { Suspense } from "react";
import { ChatSkeleton, InboxPlaceholder, OpenConversationWith } from "@/features/messaging";

async function InboxStart({ searchParams }: Pick<PageProps<"/host/messages">, "searchParams">) {
  const { with: counterpartId } = await searchParams;
  return typeof counterpartId === "string" && counterpartId ? (
    <OpenConversationWith side="host" counterpartId={counterpartId} />
  ) : (
    <InboxPlaceholder />
  );
}

/** The host's inbox with no conversation open (`?with=<renterId>` opens the one with that renter). */
export default function HostMessagesPage({ searchParams }: PageProps<"/host/messages">) {
  return (
    <Suspense fallback={<ChatSkeleton />}>
      <InboxStart searchParams={searchParams} />
    </Suspense>
  );
}
