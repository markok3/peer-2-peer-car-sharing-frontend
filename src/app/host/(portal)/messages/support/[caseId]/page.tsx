import { Suspense } from "react";
import { ChatSkeleton } from "@/features/messaging";
import { CasePanel } from "@/features/support";

async function CaseForId({ params }: Pick<PageProps<"/host/messages/support/[caseId]">, "params">) {
  const { caseId } = await params;
  return <CasePanel side="host" caseId={caseId} fallback={<ChatSkeleton />} />;
}

/** One of the host's support requests, in the Messages panel. */
export default function SupportCasePage({ params }: PageProps<"/host/messages/support/[caseId]">) {
  return (
    <Suspense fallback={<ChatSkeleton />}>
      <CaseForId params={params} />
    </Suspense>
  );
}
