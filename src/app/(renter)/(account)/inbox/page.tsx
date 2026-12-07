import { Suspense } from "react";
import { ChatSkeleton, InboxPlaceholder, OpenConversationWith } from "@/features/messaging";

async function InboxStart({ searchParams }: Pick<PageProps<"/inbox">, "searchParams">) {
  const { with: counterpartId } = await searchParams;
  return typeof counterpartId === "string" && counterpartId ? (
    <OpenConversationWith side="renter" counterpartId={counterpartId} />
  ) : (
    <InboxPlaceholder />
  );
}

/** The inbox with no conversation open (`?with=<hostId>` opens the one with that host, from a trip page). */
export default function InboxPage({ searchParams }: PageProps<"/inbox">) {
  return (
    <Suspense fallback={<ChatSkeleton />}>
      <InboxStart searchParams={searchParams} />
    </Suspense>
  );
}
