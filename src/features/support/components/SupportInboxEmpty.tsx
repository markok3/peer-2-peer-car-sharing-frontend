import { LifeBuoy } from "lucide-react";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import type { SupportSide } from "../models/SupportSide";
import { ContactSupportButton } from "./ContactSupportButton";

/** The Support filter of Messages with no requests yet. */
export function SupportInboxEmpty({ side }: { side: SupportSide }) {
  return (
    <Empty className="flex-1">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <LifeBuoy />
        </EmptyMedia>
        <EmptyTitle>No support requests</EmptyTitle>
        <EmptyDescription>
          Something not right with a {side === "host" ? "car, a trip or a payout" : "trip or a payment"}? A person from
          our team answers here.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <ContactSupportButton side={side} variant="default" size="default" />
      </EmptyContent>
    </Empty>
  );
}
