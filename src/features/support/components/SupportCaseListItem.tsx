import Link from "next/link";
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item";
import { cn } from "@/lib/utils";
import { formatCaseTime } from "../models/caseTime";
import { topicLabel } from "../models/CaseTopic";
import type { SupportCase } from "../models/SupportCase";
import { supportCasePath, type SupportSide } from "../models/SupportSide";
import { CaseStatusBadge } from "./CaseStatusBadge";

/** One request in the list: subject, topic and trip, the latest message and when, its status, unread dot. */
export function SupportCaseListItem({ supportCase, side }: { supportCase: SupportCase; side: SupportSide }) {
  const who =
    supportCase.lastAuthor === "AGENT"
      ? `${supportCase.agentFirstName ?? "Support"}: `
      : supportCase.lastAuthor === "REQUESTER"
        ? "You: "
        : "";
  return (
    <Item asChild variant="outline" className="hover:bg-muted/50">
      <Link href={supportCasePath(side, supportCase.id)}>
        <ItemContent className="min-w-0">
          <ItemTitle className={cn("min-w-0", supportCase.unread && "font-semibold")}>
            {supportCase.unread && (
              <span className="size-2 shrink-0 rounded-full bg-primary" aria-label="New reply" role="status" />
            )}
            <span className="truncate">{supportCase.subject}</span>
          </ItemTitle>
          <ItemDescription className="truncate">
            {who}
            {supportCase.lastPreview}
          </ItemDescription>
          <p className="text-caption text-muted-foreground">
            {topicLabel(supportCase.topic)}
            {supportCase.trip?.carName ? ` · ${supportCase.trip.carName}` : ""} ·{" "}
            <time dateTime={supportCase.lastActivityAt}>{formatCaseTime(supportCase.lastActivityAt)}</time>
          </p>
        </ItemContent>
        <ItemActions>
          <CaseStatusBadge status={supportCase.status} />
        </ItemActions>
      </Link>
    </Item>
  );
}
