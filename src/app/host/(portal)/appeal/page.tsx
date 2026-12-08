import { Suspense } from "react";
import type { Metadata } from "next";
import { getMyHostRestriction } from "@/features/hosts/server";
import { AppealView, NewCaseSkeleton } from "@/features/support";

export const metadata: Metadata = {
  title: "Appeal",
};

async function HostAppeal() {
  return <AppealView side="host" restriction={await getMyHostRestriction()} />;
}

/** Appeal our team's suspension or termination of the host's account. */
export default function HostAppealPage() {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <Suspense fallback={<NewCaseSkeleton />}>
        <HostAppeal />
      </Suspense>
    </div>
  );
}
