import { Suspense } from "react";
import { ChatSkeleton, ConversationPanel } from "@/features/messaging";

async function ConversationForId({ params }: Pick<PageProps<"/host/messages/[conversationId]">, "params">) {
  const { conversationId } = await params;
  return <ConversationPanel side="host" conversationId={conversationId} />;
}

/** One of the host's conversations with a renter. */
export default function HostConversationPage({ params }: PageProps<"/host/messages/[conversationId]">) {
  return (
    <Suspense fallback={<ChatSkeleton />}>
      <ConversationForId params={params} />
    </Suspense>
  );
}
