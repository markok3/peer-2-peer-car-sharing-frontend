import type { Metadata } from "next";
import { ResolutionCentreView } from "@/features/claims";

export const metadata: Metadata = {
  title: "Resolution centre",
};

/** Every damage claim the host filed: where it stands and whether the renter paid (claims v2). */
export default function HostResolutionCentrePage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <ResolutionCentreView side="host" />
    </div>
  );
}
