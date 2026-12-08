import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatCaseTime } from "../models/caseTime";
import type { SupportCase } from "../models/SupportCase";
import { supportCasePath, type SupportSide } from "../models/SupportSide";
import { CaseStatusBadge } from "./CaseStatusBadge";
import { SupportAvatar } from "./SupportAvatar";

type SupportInboxRowProps = { supportCase: SupportCase; side: SupportSide; selected: boolean };

/** A support request as a row of the Messages inbox: subject, "Support", its status, the latest message and when. */
export function SupportInboxRow({ supportCase, side, selected }: SupportInboxRowProps) {
  const who =
    supportCase.lastAuthor === "AGENT"
      ? `${supportCase.agentFirstName ?? "Support"}: `
      : supportCase.lastAuthor === "REQUESTER"
        ? "You: "
        : "";
  return (
    <Link
      href={supportCasePath(side, supportCase.id)}
      aria-current={selected ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        selected && "bg-primary-soft hover:bg-primary-soft",
      )}
    >
      <SupportAvatar />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-baseline gap-2">
          <span className={cn("truncate text-body-sm", supportCase.unread ? "font-semibold" : "font-medium")}>
            {supportCase.subject}
          </span>
          <span className="ml-auto shrink-0 text-caption text-muted-foreground">
            {formatCaseTime(supportCase.lastActivityAt)}
          </span>
        </div>
        <div className="flex min-w-0 items-center gap-1.5">
          <Badge variant="primary-soft">Support</Badge>
          <CaseStatusBadge status={supportCase.status} />
        </div>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "truncate text-body-sm",
              supportCase.unread ? "font-medium text-foreground" : "text-muted-foreground",
            )}
          >
            {who}
            {supportCase.lastPreview ?? "No messages yet"}
          </span>
          {supportCase.unread && (
            <span className="ml-auto size-2.5 shrink-0 rounded-full bg-primary" role="status" aria-label="New reply" />
          )}
        </div>
      </div>
    </Link>
  );
}
