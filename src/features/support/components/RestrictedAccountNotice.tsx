import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { RESTRICTION_REASON, isAppealOpen, type AccountRestriction } from "@/models/AccountRestriction";
import { appealPath, type SupportSide } from "../models/SupportSide";

/** Tells a suspended or terminated renter or host why, and where to appeal. */
export function RestrictedAccountNotice({ side, restriction }: { side: SupportSide; restriction: AccountRestriction }) {
  const terminated = restriction.kind === "TERMINATION";
  return (
    <Alert variant={terminated ? "error" : "warning"}>
      <ShieldAlert />
      <AlertTitle>
        {terminated ? "Our team closed your account" : "Our team suspended your account"} because of{" "}
        {RESTRICTION_REASON[restriction.reason]}
      </AlertTitle>
      <AlertDescription className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
        <span>
          {terminated
            ? "You can't book or list cars any more."
            : side === "host"
              ? "Your cars aren't shown to renters until it's lifted."
              : "You can't book cars until it's lifted."}{" "}
          {isAppealOpen(restriction) ? "If you think we got it wrong, appeal." : ""}
        </span>
        {isAppealOpen(restriction) && (
          <Button asChild size="sm" variant="outline">
            <Link href={appealPath(side)}>See why and appeal</Link>
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}
