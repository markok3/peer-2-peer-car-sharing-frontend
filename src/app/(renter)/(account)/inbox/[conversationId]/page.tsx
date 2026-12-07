import { Suspense } from "react";
import { ChatSkeleton, ConversationPanel } from "@/features/messaging";

async function ConversationForId({ params }: Pick<PageProps<"/inbox/[conversationId]">, "params">) {
  const { conversationId } = await params;
  return <ConversationPanel side="renter" conversationId={conversationId} />;
}

/** One of the renter's conversations with a host. */
export default function ConversationPage({ params }: PageProps<"/inbox/[conversationId]">) {
  return (
    <Suspense fallback={<ChatSkeleton />}>
      <ConversationForId params={params} />
    </Suspense>
  );
}
