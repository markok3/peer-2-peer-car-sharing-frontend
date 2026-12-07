import { Suspense } from "react";
import type { Metadata } from "next";
import { CaseView, CaseViewSkeleton } from "@/features/support";

export const metadata: Metadata = {
  title: "Support request",
};

async function HostCaseForId({ params }: { params: PageProps<"/host/support/[caseId]">["params"] }) {
  const { caseId } = await params;
  return <CaseView side="host" caseId={caseId} />;
}

/** One of the host's support requests: the conversation with support. */
export default function HostSupportCasePage({ params }: PageProps<"/host/support/[caseId]">) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <Suspense fallback={<CaseViewSkeleton />}>
        <HostCaseForId params={params} />
      </Suspense>
    </div>
  );
}
