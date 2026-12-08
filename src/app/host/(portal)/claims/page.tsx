import type { Metadata } from "next";
import { ClaimsView } from "@/features/claims";

export const metadata: Metadata = {
  title: "Damage claims",
};

/** The host's damage claims, open ones first. */
export default function HostClaimsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <ClaimsView side="host" />
    </div>
  );
}
