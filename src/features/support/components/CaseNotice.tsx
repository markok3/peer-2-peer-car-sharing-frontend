import type { LucideIcon } from "lucide-react";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCaseMessageTime } from "../models/caseTime";

type CaseNoticeProps = {
  text: string;
  /** When it happened (system lines); nothing for a note about the request's state. */
  at?: string;
  icon?: LucideIcon;
  tone?: "default" | "warning";
};

/** A line from the system ("Solved", "Reopened") or about the request's state, drawn like a trip chat's notice. */
export function CaseNotice({ text, at, icon: Icon = Info, tone = "default" }: CaseNoticeProps) {
  return (
    <div className="mx-auto mt-4 flex w-full max-w-md items-start gap-3 rounded-xl border bg-card px-4 py-3 text-card-foreground shadow-xs">
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full",
          tone === "warning"
            ? "bg-warning-soft text-warning-soft-foreground"
            : "bg-primary-soft text-primary-soft-foreground",
        )}
      >
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1 self-center">
        <p className="text-body-sm wrap-anywhere">{text}</p>
        {at && (
          <time dateTime={at} className="text-caption text-muted-foreground">
            {formatCaseMessageTime(at)}
          </time>
        )}
      </div>
    </div>
  );
}
