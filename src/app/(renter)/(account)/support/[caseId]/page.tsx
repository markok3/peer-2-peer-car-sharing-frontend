import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CaseView, CaseViewSkeleton } from "@/features/support";

export const metadata: Metadata = {
  title: "Support request",
};

async function CaseForId({ params }: { params: PageProps<"/support/[caseId]">["params"] }) {
  const { caseId } = await params;
  return <CaseView side="renter" caseId={caseId} />;
}

/** One of the renter's support requests: the conversation with support. */
export default function SupportCasePage({ params }: PageProps<"/support/[caseId]">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 pt-6 pb-16 sm:px-6">
        <Suspense fallback={<CaseViewSkeleton />}>
          <CaseForId params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
