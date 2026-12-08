import { Suspense } from "react";
import { ChatSkeleton } from "@/features/messaging";
import { CasePanel } from "@/features/support";

async function CaseForId({ params }: Pick<PageProps<"/inbox/support/[caseId]">, "params">) {
  const { caseId } = await params;
  return <CasePanel side="renter" caseId={caseId} fallback={<ChatSkeleton />} />;
}

/** One of the renter's support requests, in the Messages panel. */
export default function SupportCasePage({ params }: PageProps<"/inbox/support/[caseId]">) {
  return (
    <Suspense fallback={<ChatSkeleton />}>
      <CaseForId params={params} />
    </Suspense>
  );
}
