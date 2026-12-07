import type { Metadata } from "next";
import { SupportCasesView } from "@/features/support";

export const metadata: Metadata = {
  title: "Support",
};

/** The host's support requests. */
export default function HostSupportPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <SupportCasesView side="host" />
    </div>
  );
}
